import { app } from 'electron';
import { readFile, rename, writeFile } from 'fs/promises';
import { join } from 'path';

// Os dados ficam num arquivo JSON na pasta do app no Windows
// (C:\Users\<usuario>\AppData\Roaming\morada-cambui\morada-dados.json)
function dataFilePath(): string {
  return join(app.getPath('userData'), 'morada-dados.json');
}

export async function loadData(): Promise<unknown | null> {
  try {
    return JSON.parse(await readFile(dataFilePath(), 'utf-8'));
  } catch {
    // Primeira vez abrindo o app: ainda não existe arquivo
    return null;
  }
}

export async function saveData(data: unknown): Promise<void> {
  const filePath = dataFilePath();
  const tempPath = `${filePath}.tmp`;
  // Salva primeiro num arquivo temporário e depois troca,
  // assim o arquivo principal nunca fica pela metade se o PC desligar
  await writeFile(tempPath, JSON.stringify(data), 'utf-8');
  await rename(tempPath, filePath);
}
