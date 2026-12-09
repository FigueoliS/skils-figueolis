import { format, transports } from "winston";
import type { LoggerOptions } from "winston";
import { configService } from "./config.service";

const isLocal = configService.get<string>("ENV_AMB") === "LOCAL";

export const winstonConfig: LoggerOptions = {
  level: isLocal ? "debug" : "info",
  format: format.combine(format.timestamp(), isLocal ? format.simple() : format.json()),
  transports: [new transports.Console()],
};
