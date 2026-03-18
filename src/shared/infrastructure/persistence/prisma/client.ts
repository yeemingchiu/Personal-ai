import { PrismaClient } from "@prisma/client";

type PrismaTransactionClient = Omit<
  PrismaClient,
  "$connect" | "$disconnect" | "$on" | "$transaction" | "$use" | "$extends"
>;

export type DbClient = PrismaClient | PrismaTransactionClient;

export const createPrismaClient = (): PrismaClient => new PrismaClient();
