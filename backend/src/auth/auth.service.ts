import { Injectable, UnauthorizedException } from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';

import { PrismaService } from '../common/prisma.service';

import * as bcrypt from 'bcrypt';



@Injectable()

export class AuthService {

    constructor(

        private prisma: PrismaService,

        private jwtService: JwtService,

    ) { }



    async validateUser(email: string, pass: string): Promise<any> {

        const user = await this.prisma.user.findUnique({ where: { email } });

        if (user && await bcrypt.compare(pass, user.password)) {

            const { password, ...result } = user;

            return result;

        }

        return null;

    }



    async login(user: any) {

        const payload = { email: user.email, sub: user.id, role: user.role };

        return {

            access_token: this.jwtService.sign(payload),

            user: {

                id: user.id,

                email: user.email,

                role: user.role,

                name: user.name,

            }

        };

    }



    async register(data: any) {

        const hashedPassword = await bcrypt.hash(data.password, 10);

        return this.prisma.user.create({

            data: {

                ...data,

                password: hashedPassword,

            },

        });

    }

}

