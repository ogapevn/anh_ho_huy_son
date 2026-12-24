export interface CalculatorInput {
  mode: 'direct' | 'floor'
  area: number
  floors: number
  wallFactor: number
  openings: number
  ceiling: boolean
  coats: number
  coverage: number
  primerCoverage: number
  wastePercent: number
  packageLiters: number
  putty: boolean
  puttyRate: number
  bagKg: number
}
export interface MaterialEstimate {
  label: string
  quantity: number
  unit: 'lít' | 'kg'
  packages: number
  packageSize: number
  packageName: 'thùng' | 'bao'
}
export interface Estimate {
  wallArea: number
  ceilingArea: number
  materials: MaterialEstimate[]
}
export const defaultInput: CalculatorInput = {
  mode: 'direct',
  area: 100,
  floors: 1,
  wallFactor: 3.5,
  openings: 0,
  ceiling: false,
  coats: 2,
  coverage: 10,
  primerCoverage: 10,
  wastePercent: 10,
  packageLiters: 18,
  putty: false,
  puttyRate: 1.2,
  bagKg: 40,
}

export function calculatePaint(input: CalculatorInput): Estimate {
  const positive = [
    input.area,
    input.coats,
    input.coverage,
    input.primerCoverage,
    input.packageLiters,
  ]
  if (input.mode === 'floor') positive.push(input.floors, input.wallFactor)
  if (input.putty) positive.push(input.puttyRate, input.bagKg)
  if (
    positive.some((value) => !Number.isFinite(value) || value <= 0) ||
    !Number.isFinite(input.wastePercent) ||
    input.wastePercent < 0 ||
    input.wastePercent > 100 ||
    !Number.isFinite(input.openings) ||
    input.openings < 0 ||
    !Number.isInteger(input.coats) ||
    input.coats > 10 ||
    (input.mode === 'floor' && (!Number.isInteger(input.floors) || input.floors > 100))
  ) {
    throw new Error('Nhập số dương hợp lệ; số lớp và số tầng là số nguyên, hao hụt từ 0–100%.')
  }
  const gross = input.mode === 'floor' ? input.area * input.floors * input.wallFactor : input.area
  const wallArea = gross - input.openings
  if (wallArea <= 0 || !Number.isFinite(wallArea) || wallArea > 1_000_000)
    throw new Error('Diện tích sau khi trừ cửa phải lớn hơn 0 và không quá 1.000.000 m².')
  const ceilingArea = input.ceiling && input.mode === 'floor' ? input.area * input.floors : 0
  const factor = 1 + input.wastePercent / 100
  const material = (
    label: string,
    quantity: number,
    unit: 'lít' | 'kg',
    size: number,
  ): MaterialEstimate => {
    if (!Number.isFinite(quantity) || quantity > 1_000_000_000)
      throw new Error('Kết quả quá lớn. Vui lòng kiểm tra lại định mức và diện tích.')
    // Round only the displayed quantity; packaging uses the full-precision amount.
    return {
      label,
      quantity,
      unit,
      packages: Math.ceil(quantity / size),
      packageSize: size,
      packageName: unit === 'kg' ? 'bao' : 'thùng',
    }
  }
  const materials = [
    material(
      'Sơn lót (1 lớp)',
      ((wallArea + ceilingArea) / input.primerCoverage) * factor,
      'lít',
      input.packageLiters,
    ),
    material(
      `Sơn phủ tường (${input.coats} lớp)`,
      ((wallArea * input.coats) / input.coverage) * factor,
      'lít',
      input.packageLiters,
    ),
  ]
  if (ceilingArea)
    materials.push(
      material(
        `Sơn trần (${input.coats} lớp)`,
        ((ceilingArea * input.coats) / input.coverage) * factor,
        'lít',
        input.packageLiters,
      ),
    )
  if (input.putty)
    materials.unshift(
      material(
        'Bột bả (định mức cả hệ)',
        (wallArea + ceilingArea) * input.puttyRate * factor,
        'kg',
        input.bagKg,
      ),
    )
  return { wallArea, ceilingArea, materials }
}
