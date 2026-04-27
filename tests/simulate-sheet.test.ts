import { afterEach, describe, expect, it } from 'vitest'
import { simulateSheet } from '../src/shared/casualties/simulate-sheet'

describe('simulateSheet', () => {
  afterEach(() => {
    delete (window as any).__reactSheetStore
    history.pushState({}, '', '/')
  })

  it('fills five columns, then continues updating the same cells', async () => {
    history.pushState({}, '', '/?step=react-10')

    const writes: Array<{ address: string; value: string }> = []
    ;(window as any).__reactSheetStore = {
      setCellRaw(address: string, value: string) {
        writes.push({ address, value })
      }
    }

    await new Promise<void>(resolve => {
      simulateSheet(() => resolve(), { preferStore: true })
    })

    expect(writes).toHaveLength(100)
    expect(new Set(writes.map(({ address }) => address)).size).toBe(100)
    expect(writes.every(({ address }) => /^[A-E]\d+$/.test(address))).toBe(true)

    expect(writes[0]).toEqual({ address: 'A1', value: '1' })
    expect(writes[19]).toEqual({ address: 'A20', value: '20' })
    expect(writes[20]).toEqual({ address: 'B1', value: '21' })
    expect(writes[39]).toEqual({ address: 'B20', value: '40' })
    expect(writes[40]).toEqual({ address: 'C1', value: '41' })
    expect(writes[59]).toEqual({ address: 'C20', value: '60' })
    expect(writes[60]).toEqual({ address: 'D1', value: '61' })
    expect(writes[79]).toEqual({ address: 'D20', value: '80' })
    expect(writes[80]).toEqual({ address: 'E1', value: '81' })
    expect(writes[99]).toEqual({ address: 'E20', value: '100' })
  })
})
