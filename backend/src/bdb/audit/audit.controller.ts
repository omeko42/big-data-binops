import { Controller, ForbiddenException, Get, Query, Req, UseGuards, UseInterceptors } from '@nestjs/common';
import { AuthGuard } from '@app_core/auth/auth.guard';
import { CurrentUserInterceptor } from '@app_core/helper/interceptor/current-user.interceptor';
import { AuditService } from './audit.service';

@UseGuards(AuthGuard)
@UseInterceptors(CurrentUserInterceptor)
@Controller('bdb/audit-log')
export class AuditController {
    constructor(private readonly service: AuditService) {}

    private assertAdminAuditAccess(user: any) {
        const role = String(user?.role_bdb || user?.role_name || '').trim().toLowerCase();
        if (!['superadmin', 'admin_binops', 'testing', 'vendor_mitra', 'vendor', 'mitra'].includes(role)) {
            throw new ForbiddenException('Hanya Superadmin atau Admin Binops yang dapat mengakses Log Audit.');
        }
    }

    @Get()
    list(@Req() req: any, @Query() q: Record<string, any>) {
        this.assertAdminAuditAccess(req?.user);
        return this.service.list(q || {});
    }

    @Get('filters')
    filters(@Req() req: any) {
        this.assertAdminAuditAccess(req?.user);
        return this.service.filters();
    }
}

