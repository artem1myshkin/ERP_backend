import { initMainDataSource } from './main-data-source';
import { ensureBucket } from '../modules/images/minio.service';

export async function initApplicationDataSources(): Promise<void> {
  await initMainDataSource();
  await ensureBucket();
}

