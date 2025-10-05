import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
export type MachineDocument = Machine & Document;
@Schema({ timestamps: true })
export class Machine {
  @Prop({ required: true })
  ownerId: string;
  @Prop({ required: true })
  hostname: string;
  @Prop({ required: true })
  cpuCores: number;
  @Prop({ required: true })
  memorySize: number;
  @Prop({ required: true })
  diskSize: number;
  @Prop({ required: true })
  os: string;
  @Prop({ required: true })
  status: string;
  @Prop()
  idempotencyKey?: string;
}
export const MachineSchema = SchemaFactory.createForClass(Machine);
MachineSchema.index({ idempotencyKey: 1 }, { unique: true, sparse: true });
