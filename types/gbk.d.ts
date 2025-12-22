declare module 'gbk.js' {
  export function encode(str: string): number[]
  export function decode(bytes: number[]): string
}