import { SetMetadata } from '@nestjs/common';

export const PERMITIR_PASSWORD_TEMPORAL_KEY = 'permitirPasswordTemporal';
export const PermitirPasswordTemporal = () => SetMetadata(PERMITIR_PASSWORD_TEMPORAL_KEY, true);
