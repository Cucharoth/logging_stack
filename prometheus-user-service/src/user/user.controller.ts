import { Controller, Get, Param } from '@nestjs/common';
import { UserService } from './user.service';
import { MessagePattern } from '@nestjs/microservices';

@Controller()
export class UserController {
    constructor(private readonly userService: UserService) {}

    @MessagePattern({ cmd: 'findOne' })
    findOne(data: { id: string }) {
        return this.userService.findOne(data.id);
    }
}
