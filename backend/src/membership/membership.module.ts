import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { MembershipController } from './membership.controller.js';
import { MembershipService } from './membership.service.js';

@Module({ imports: [AuthModule], controllers: [MembershipController], providers: [MembershipService] })
export class MembershipModule {}
