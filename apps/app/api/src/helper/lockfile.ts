import { ensureFileSync } from 'fs-extra/esm'
import lockfile, { type LockOptions } from 'proper-lockfile'

const lockfileConfig: LockOptions = {
  stale: 5000, // 5 seconds
}

export class LockFile {
  private releaseLockFile: (() => Promise<void>) | null = null

  public constructor(public readonly file: string) {
    this.file = file

    ensureFileSync(this.file)

    process.on('exit', async () => {
      await this.unlock()
    })
  }

  public lockSync(): void {
    if (this.releaseLockFile) {
      return
    }

    lockfile.lockSync(this.file, {
      ...lockfileConfig,
    })
  }

  public async lock(): Promise<void> {
    if (this.releaseLockFile) {
      return
    }

    const releaseFn = await lockfile.lock(this.file, {
      ...lockfileConfig,
    })

    this.releaseLockFile = releaseFn
  }

  public async unlock(): Promise<void> {
    if (!this.releaseLockFile) {
      return
    }

    await this.releaseLockFile()
    this.releaseLockFile = null
  }

  public async isLocked(): Promise<boolean> {
    return lockfile.check(this.file, {
      ...lockfileConfig,
    })
  }

  public isLockedSync(): boolean {
    return lockfile.checkSync(this.file, {
      ...lockfileConfig,
    })
  }
}
