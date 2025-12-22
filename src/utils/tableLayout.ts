import type { TableComponent, TableCellData } from '@/types'

// 单元格布局结果
export interface GridCell {
  row: number // 起始行索引（0-based）
  col: number // 起始列索引（0-based）
  rowSpan: number
  colSpan: number
  xMm: number
  yMm: number
  widthMm: number
  heightMm: number
  content: TableCellData
}

// 边框线段（坐标均相对于表格左上角，单位：mm）
export interface BorderSegment {
  xMm: number
  yMm: number
  widthMm: number
  heightMm: number
}

export interface TableLayout {
  rows: number
  cols: number
  rowHeightsMm: number[]
  colWidthsMm: number[]
  rowStartMm: number[]
  colStartMm: number[]
  cells: GridCell[]             // 仅包含“主单元格”（合并后的单元格）
  horizontalBorders: BorderSegment[]
  verticalBorders: BorderSegment[]
}

/**
 * 基于 TableComponent 计算统一的表格布局信息
 * - 使用与画布渲染相同的合并逻辑
 * - 所有尺寸以 mm 为单位，便于画布和打印共用
 */
export function layoutTable(component: TableComponent): TableLayout {
  const rows = component.rows || 0
  const cols = component.cols || 0

  const rowHeightsMm: number[] = []
  const colWidthsMm: number[] = []

  // 1. 列宽（mm）
  if (component.columnWidths && component.columnWidths.length === cols) {
    const totalWidth = component.width
    for (let i = 0; i < cols; i++) {
      colWidthsMm[i] = (component.columnWidths[i] / 100) * totalWidth
    }
  } else {
    const w = component.width / (cols || 1)
    for (let i = 0; i < cols; i++) {
      colWidthsMm[i] = w
    }
  }

  // 2. 行高（mm）
  const rawRowHeights = (component as any).rowHeights as number[] | undefined
  if (rawRowHeights && rawRowHeights.length === rows) {
    for (let i = 0; i < rows; i++) {
      rowHeightsMm[i] = rawRowHeights[i]
    }
  } else {
    const h = component.height / (rows || 1)
    for (let i = 0; i < rows; i++) {
      rowHeightsMm[i] = h
    }
  }

  // 3. 行列起点（累加）
  const rowStartMm: number[] = [0]
  for (let i = 1; i < rows; i++) {
    rowStartMm[i] = rowStartMm[i - 1] + rowHeightsMm[i - 1]
  }

  const colStartMm: number[] = [0]
  for (let i = 1; i < cols; i++) {
    colStartMm[i] = colStartMm[i - 1] + colWidthsMm[i - 1]
  }

  // 4. 构建单元格布局（主单元格列表 + masterGrid）
  const cells: GridCell[] = []
  const masterGrid: (GridCell | null)[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => null)
  )

  const tableData = component.tableData || []

  for (let row = 0; row < Math.min(rows, tableData.length); row++) {
    const rowData = tableData[row] || []
    let tableCol = 0
    let dataIndex = 0

    while (tableCol < cols && dataIndex < rowData.length) {
      const cellData = rowData[dataIndex] as any as TableCellData | undefined

      if (cellData && typeof cellData === 'object') {
        const rowSpan = cellData.rowspan || 1
        const colSpan = cellData.colspan || 1

        // 计算该单元格的物理尺寸
        let widthMm = 0
        for (let c = tableCol; c < tableCol + colSpan && c < cols; c++) {
          widthMm += colWidthsMm[c]
        }

        let heightMm = 0
        for (let r = row; r < row + rowSpan && r < rows; r++) {
          heightMm += rowHeightsMm[r]
        }

        const cell: GridCell = {
          row,
          col: tableCol,
          rowSpan,
          colSpan,
          xMm: colStartMm[tableCol],
          yMm: rowStartMm[row],
          widthMm,
          heightMm,
          content: cellData
        }

        cells.push(cell)

        // 填 masterGrid
        for (let r = row; r < row + rowSpan && r < rows; r++) {
          for (let c = tableCol; c < tableCol + colSpan && c < cols; c++) {
            masterGrid[r][c] = cell
          }
        }

        tableCol += colSpan
      } else {
        tableCol++
      }

      dataIndex++
    }
  }

  // 5. 计算边框线段
  const horizontalBorders: BorderSegment[] = []
  const verticalBorders: BorderSegment[] = []
  const totalWidthMm = component.width
  const totalHeightMm = component.height

  const borderWidthMm = (component.borderWidth || 0.2) / 3.78 // 简单估算：px -> mm

  // 顶部和底部外框
  horizontalBorders.push({
    xMm: 0,
    yMm: 0,
    widthMm: totalWidthMm,
    heightMm: borderWidthMm
  })

  horizontalBorders.push({
    xMm: 0,
    yMm: totalHeightMm - borderWidthMm,
    widthMm: totalWidthMm,
    heightMm: borderWidthMm
  })

  // 左右外框
  verticalBorders.push({
    xMm: 0,
    yMm: 0,
    widthMm: borderWidthMm,
    heightMm: totalHeightMm
  })

  verticalBorders.push({
    xMm: totalWidthMm - borderWidthMm,
    yMm: 0,
    widthMm: borderWidthMm,
    heightMm: totalHeightMm
  })

  // 内部水平分隔线（行之间）
  for (let r = 1; r < rows; r++) {
    const yMm = rowStartMm[r]

    let segmentStartCol: number | null = null

    for (let c = 0; c < cols; c++) {
      const upper = masterGrid[r - 1][c]
      const lower = masterGrid[r][c]

      const shouldHaveLine = upper !== lower // 同一个合并单元格则不画线

      if (shouldHaveLine) {
        if (segmentStartCol === null) {
          segmentStartCol = c
        }
      } else {
        if (segmentStartCol !== null) {
          // 结束一个连续区间
          let widthMm = 0
          for (let cc = segmentStartCol; cc < c; cc++) {
            widthMm += colWidthsMm[cc]
          }

          horizontalBorders.push({
            xMm: colStartMm[segmentStartCol],
            yMm,
            widthMm,
            heightMm: borderWidthMm
          })
          segmentStartCol = null
        }
      }
    }

    // 行尾还有未结束的区间
    if (segmentStartCol !== null) {
      let widthMm = 0
      for (let cc = segmentStartCol; cc < cols; cc++) {
        widthMm += colWidthsMm[cc]
      }

      horizontalBorders.push({
        xMm: colStartMm[segmentStartCol],
        yMm,
        widthMm,
        heightMm: borderWidthMm
      })
    }
  }

  // 内部垂直分隔线（列之间）
  for (let c = 1; c < cols; c++) {
    const xMm = colStartMm[c]

    let segmentStartRow: number | null = null

    for (let r = 0; r < rows; r++) {
      const left = masterGrid[r][c - 1]
      const right = masterGrid[r][c]

      const shouldHaveLine = left !== right

      if (shouldHaveLine) {
        if (segmentStartRow === null) {
          segmentStartRow = r
        }
      } else {
        if (segmentStartRow !== null) {
          let heightMm = 0
          for (let rr = segmentStartRow; rr < r; rr++) {
            heightMm += rowHeightsMm[rr]
          }

          verticalBorders.push({
            xMm,
            yMm: rowStartMm[segmentStartRow],
            widthMm: borderWidthMm,
            heightMm
          })
          segmentStartRow = null
        }
      }
    }

    if (segmentStartRow !== null) {
      let heightMm = 0
      for (let rr = segmentStartRow; rr < rows; rr++) {
        heightMm += rowHeightsMm[rr]
      }

      verticalBorders.push({
        xMm,
        yMm: rowStartMm[segmentStartRow],
        widthMm: borderWidthMm,
        heightMm
      })
    }
  }

  return {
    rows,
    cols,
    rowHeightsMm,
    colWidthsMm,
    rowStartMm,
    colStartMm,
    cells,
    horizontalBorders,
    verticalBorders
  }
}



