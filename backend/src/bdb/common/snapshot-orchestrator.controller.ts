import { Controller, ForbiddenException, Get, Post, Req, UseGuards, UseInterceptors } from '@nestjs/common';
import { AuthGuard } from '@app_core/auth/auth.guard';
import { CurrentUserInterceptor } from '@app_core/helper/interceptor/current-user.interceptor';
import { BdbSnapshotOrchestratorService } from './snapshot-orchestrator.service';
import { BdbJobQueueService } from './job-queue.service';

@Controller('bdb/system/orchestrator')
export class BdbSnapshotOrchestratorController {
    constructor(
        private readonly orchestrator: BdbSnapshotOrchestratorService,
        private readonly jobQueue: BdbJobQueueService
    ) {}

    @Get('queue-status')
    getQueueStatus() {
        return {
            status: 1,
            data: this.jobQueue.getStatus()
        };
    }

    @Post('trigger-recalculate')
    @UseGuards(AuthGuard)
    @UseInterceptors(CurrentUserInterceptor)
    async triggerRecalculate(@Req() req: any) {
        const role = String(req?.user?.role_bdb || req?.user?.role_name || '').toLowerCase();
        if (!['superadmin', 'admin_binops'].includes(role)) {
            throw new ForbiddenException('Hanya Superadmin atau Admin Binops yang dapat memicu recalculate snapshot.');
        }
        const user = req?.user?.email || req?.user?.name || `user#${req?.user?.id}`;
        this.orchestrator.triggerSequentialRecalculate(`Triggered by ${user}`);
        return {
            status: 1,
            message: 'Siklus recalculate index sekuensial berhasil didaftarkan ke antrean.',
            data: this.jobQueue.getStatus()
        };
    }
}