import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HttpModule } from '@nestjs/axios';
import { MachineModule } from './machine/machine.module';
@Module({
  imports: [
    MongooseModule.forRoot(process.env.MONGO_URI || 'mongodb://localhost:27017/vm_mgmt_machine'),
    HttpModule,
    MachineModule,
  ],
})
export class AppModule {}
