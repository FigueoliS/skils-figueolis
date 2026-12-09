import { ConfigService } from "@nestjs/config";

/**
 * Instância avulsa do ConfigService.
 *
 * Existe para que arquivos de configuração possam ler o ambiente antes de o
 * container de injeção do Nest estar montado, que é exatamente o caso do
 * winston e do módulo de cache, avaliados na composição do AppModule.
 */
export const configService = new ConfigService();
