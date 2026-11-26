export enum Permission {
  None = 0,
  Read = 4,
  Write = 2,
  Execute = 1,

  ReadWrite = 6,
  ReadExecute = 5,
  WriteExecute = 3,
  ReadWriteExecute = 7,
}

export interface FileSystemEntry {
  path: string
  type: 'file' | 'directory'
  permissions: {
    owner: Permission
    group: Permission
    others: Permission
  }
  owner: {
    userName: string
    groupName: string
  }
}

export type FileSystemPathsRecord = Record<
  string,
  FileSystemEntry | ((...args: any[]) => FileSystemEntry)
>
