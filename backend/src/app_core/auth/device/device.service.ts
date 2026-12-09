import { Injectable, UnauthorizedException } from '@nestjs/common';
import { CreateDeviceDto } from '@app_core/auth/device/dto/create-device.dto';
import { UpdateDeviceDto } from '@app_core/auth/device/dto/update-device.dto';
import { DataSource, Repository } from 'typeorm';
import { Device } from '@app_core/auth/device/entities/device.entity';
import { TableHelperService } from '@app_core/helper/service/table.helper.service';
import { v4 as uuidv4 } from 'uuid';
import { AuthGuard } from '@app_core/auth/auth.guard';

@Injectable()
export class DeviceService {
    private readonly deviceRepository: Repository<Device>;
    private readonly response: any;
    private readonly tableHelper: any;
    private geoColsReady = false;
    constructor(private readonly dataSource: DataSource) {
        this.deviceRepository = this.dataSource.getRepository(Device);
        this.tableHelper = new TableHelperService();
    }

    async ensureGeoColumns() {
        if (this.geoColsReady) return;
        await this.dataSource
            .query(`
                ALTER TABLE auth_devices
                  ADD COLUMN IF NOT EXISTS ip_address varchar(64),
                  ADD COLUMN IF NOT EXISTS login_location varchar(255),
                  ADD COLUMN IF NOT EXISTS login_isp varchar(255),
                  ADD COLUMN IF NOT EXISTS login_lat double precision,
                  ADD COLUMN IF NOT EXISTS login_lon double precision
            `)
            .catch(() => {});
        this.geoColsReady = true;
    }

    async create(
        userId: number,
        deviceName: string,
        deviceVendor: string,
        deviceOs: string,
        browser: string,
        netInfo?: { ipAddress?: string | null; location?: string | null; isp?: string | null; lat?: number | null; lon?: number | null }
    ): Promise<Device> {
        await this.ensureGeoColumns();
        const deviceToken = uuidv4();
        const requestToken = uuidv4();
        const device = this.deviceRepository.create({
            device_name: deviceName,
            device_os: deviceOs,
            device_browser: browser,
            device_vendor: deviceVendor,
            ip_address: netInfo?.ipAddress || null,
            login_location: netInfo?.location || null,
            login_isp: netInfo?.isp || null,
            login_lat: netInfo?.lat ?? null,
            login_lon: netInfo?.lon ?? null,
            device_token: deviceToken,
            request_token: requestToken,
            refresh_token: requestToken,
            last_hit: new Date(Date.now()),
            last_token_change: new Date(Date.now()),
            refresh_token_expired_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            user: { id: userId }
        });
        return this.deviceRepository.save(device);
    }

    async findAll(request: any) {
        try {
            const queryBuilder = this.deviceRepository.createQueryBuilder('device');
            queryBuilder.leftJoinAndSelect('device.user', 'user');
            const user = request['user'];
            queryBuilder.where('user.id = :userId', { userId: user.id });
            const result = await this.tableHelper.applyFilters(queryBuilder, request, {
                coreTable: 'device',
                searchingAll: ['device_name', 'device_token'],
                searching: ['device_name', 'device_token'],
                searchingOption: ['device_name', 'device_token'],
                searchingOrWhere: ['device_name', 'device_token'],
                searchingBeetween: ['created_at'],
                yearMonthFilter: ['created_at'],
                sorting: ['id', 'user.id']
            });
            return result;
        } catch (error) {
            throw error;
        }
    }

    findOne(id: number) {
        return `This action returns a #${id} device`;
    }

    async ReNewRefreshToken(refresh_token: string) {
        const data = await this.deviceRepository.findOne({
            where: { refresh_token: refresh_token },
            relations: ['user'] // join dengan relasi user
        });
        if (!data || !data.user) {
            throw new UnauthorizedException('Sesi refresh token tidak valid.');
        }

        const userStatus = String(data.user.status || '').trim().toUpperCase();
        const approvalStatus = String(data.user.approval_status || 'APPROVED').trim().toUpperCase();
        const isActive =
            !data.user.deactivated_at &&
            !data.user.self_deactivated_at &&
            !(data.user as any)?.Timestamps?.deleted_at &&
            approvalStatus === 'APPROVED' &&
            (userStatus === 'AKTIF' || userStatus === 'ACTIVE');

        if (!isActive) {
            await this.revokeAllByUserId(Number(data.user.id)).catch(() => {});
            throw new UnauthorizedException('Akun Anda tidak aktif atau telah dinonaktifkan.');
        }

        const { password, security_pin_hash, totp_secret, ...userWithoutPassword } = data.user as any;
        const payload = {
            id: data.user.id,
            username: data.user.name,
            device_id: data.id,
            device_token: data.device_token,
            user: userWithoutPassword
        };
        if (data.refresh_token_expired_at <= new Date()) {
            await this.remove(data.id).catch(() => {});
            throw new UnauthorizedException('Refresh token has expired');
        }

        const newRefreshToken = uuidv4();
        const newExpiryDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // +7 hari

        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            await queryRunner.manager.update(
                this.deviceRepository.target, // Entity target (bisa DeviceEntity)
                { id: data.id }, // Kondisi WHERE
                {
                    refresh_token: newRefreshToken,
                    refresh_token_expired_at: newExpiryDate
                } // Data yang diupdate
            );
            await queryRunner.commitTransaction();
            data.refresh_token = newRefreshToken;
            data.refresh_token_expired_at = newExpiryDate;
            return { data, payload };
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    update(id: number, updateDeviceDto: UpdateDeviceDto) {
        return `This action updates a #${id} device`;
    }

    async remove(id: number) {
        const data = await this.deviceRepository.findOneBy({
            id: id
        });
        if (!data) return null;
        AuthGuard.evictDeviceToken(data.device_token);
        return await this.deviceRepository.remove(data);
    }

    /**
     * Cabut SEMUA sesi perangkat milik userId (hard-delete di auth_devices + bersihkan cache lokal AuthGuard).
     * Dipakai saat ganti password, reset password, suspend/nonaktif akun, atau mutasi keluar Reserse.
     */
    async revokeAllByUserId(userId: number, exceptDeviceId?: number): Promise<number> {
        const uid = Number(userId || 0);
        if (!uid) return 0;
        const keepId = Number(exceptDeviceId || 0);
        let rows: any[] = [];
        if (keepId > 0) {
            rows = await this.dataSource.query(
                'DELETE FROM auth_devices WHERE "userId" = $1 AND id <> $2 RETURNING id, device_token',
                [uid, keepId]
            );
            for (const r of rows) AuthGuard.evictDeviceToken(r?.device_token);
        } else {
            rows = await this.dataSource.query(
                'DELETE FROM auth_devices WHERE "userId" = $1 RETURNING id, device_token',
                [uid]
            );
            AuthGuard.evictUserCache(uid);
        }
        return Array.isArray(rows) ? rows.length : 0;
    }
}
