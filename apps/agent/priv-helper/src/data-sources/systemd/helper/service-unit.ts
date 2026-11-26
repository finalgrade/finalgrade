import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createNanoId } from '@repo/utils'
import { runCommand } from '@repo/utils/node'
import { move, remove } from 'fs-extra/esm'
import { BIN } from '#priv-helper/library/constant/bin.js'
import type { TenantServiceStatus } from '#priv-helper/library/entites/tenant/tenant-service-status.js'
import {
  buildSystemdUnitFileContent,
  type SystemUnitConfigInput,
} from './create-unit.js'
import { getSystemdServiceStatus } from './get-tenant-service-state.js'
import { verifyServiceUnit } from './verify.js'

interface ServiceUnitOptions {
  riskLevelThreshold?: number
}

export class ServiceUnit {
  private options: ServiceUnitOptions

  public constructor(
    private unitName: string,
    options?: ServiceUnitOptions
  ) {
    this.unitName = unitName
    this.options = {
      riskLevelThreshold: options?.riskLevelThreshold ?? 1.2,
    }
  }

  private getServiceName(): string {
    return `${this.unitName}.service`
  }

  public async start(): Promise<void> {
    await runCommand({
      args: ['start', this.getServiceName()],
      command: BIN.systemctl,
    })
  }

  public async restart(): Promise<void> {
    await runCommand({
      args: ['restart', this.getServiceName()],
      command: BIN.systemctl,
    })
  }

  public async stop(): Promise<void> {
    await runCommand({
      args: ['stop', this.getServiceName()],
      command: BIN.systemctl,
    })
  }

  public async remove(): Promise<void> {
    await this.disable()

    await remove(join('/etc/systemd/system/', this.getServiceName()))
  }

  public async enable(): Promise<void> {
    await runCommand({
      args: ['enable', this.getServiceName()],
      command: BIN.systemctl,
    })
  }

  public async disable(): Promise<void> {
    await this.stop()

    await runCommand({
      args: ['disable', this.getServiceName()],
      command: BIN.systemctl,
    })
  }

  public async isEnabled(): Promise<boolean> {
    const result = await runCommand({
      args: ['is-enabled', this.getServiceName()],
      command: BIN.systemctl,
    })

    return result.trim() === 'enabled'
  }

  public async getServiceStatus(): Promise<TenantServiceStatus> {
    return getSystemdServiceStatus(this.getServiceName())
  }

  public async upsert(args: SystemUnitConfigInput): Promise<boolean> {
    const content = buildSystemdUnitFileContent(args)

    const filePath = join('/etc/systemd/system/', this.getServiceName())
    const currentContent = await readFile(filePath, 'utf-8').catch(() => null)

    if (currentContent === content) {
      return false
    }

    const tempUnitName = `${this.unitName}.${createNanoId()}.service`
    const tempFilePath = join('/etc/systemd/system/', tempUnitName)

    await writeFile(tempFilePath, content)

    // verify
    try {
      await verifyServiceUnit(tempUnitName, this.options.riskLevelThreshold)
      await move(tempFilePath, filePath, { overwrite: true })
      return true
    } catch (error) {
      await remove(tempFilePath)

      throw new Error(
        `Failed to verify the service unit ${this.getServiceName()}`,
        {
          cause: error,
        }
      )
    }
  }
}
