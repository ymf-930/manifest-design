import { ref } from 'vue'
import { useDesignStore } from '@/stores'
import { message } from 'ant-design-vue'

export interface TemplatePreset {
  id: string
  name: string
  description: string
  thumbnail?: string
  category: string
  config: any
}

export function useTemplatePresets() {
  const designStore = useDesignStore()
  
  // 预设模板列表
  const presets = ref<TemplatePreset[]>([
    // ==================== 产品标签类 ====================
    {
      id: 'simple-product-label',
      name: '简约产品标签',
      description: '简洁的产品标签，包含产品名称、条码和价格信息',
      category: '产品标签',
      config: {
        "_type": "design-config",
        "_version": "1.0",
        "components": [
          {
            "id": "product_name",
            "type": "text",
            "name": "产品名称",
            "x": 2,
            "y": 2,
            "width": 56,
            "height": 5,
            "rotation": 0,
            "opacity": 1,
            "visible": true,
            "locked": false,
            "zIndex": 1,
            "content": "${productName}",
            "fontSize": 4.0,
            "fontFamily": "Microsoft YaHei, Arial",
            "textColor": "#000000",
            "textAlign": "center",
            "fontWeight": "bold"
          },
          {
            "id": "product_barcode",
            "type": "barcode",
            "name": "产品条码",
            "x": 5,
            "y": 9,
            "width": 50,
            "height": 12,
            "rotation": 0,
            "opacity": 1,
            "visible": true,
            "locked": false,
            "zIndex": 2,
            "content": "${productCode}",
            "barcodeType": "CODE128",
            "showText": true,
            "fontSize": 5
          },
          {
            "id": "price_info",
            "type": "price",
            "name": "价格信息",
            "x": 2,
            "y": 23,
            "width": 28,
            "height": 6,
            "rotation": 0,
            "opacity": 1,
            "visible": true,
            "locked": false,
            "zIndex": 3,
            "price": "${price}",
            "originalPrice": "${originalPrice}",
            "currency": "CNY",
            "decimals": 2,
            "useThousandSeparator": true,
            "showOriginalPrice": true,
            "showDiscount": true,
            "discountFormat": "percent",
            "fontSize": 5,
            "fontFamily": "Microsoft YaHei, Arial",
            "textColor": "#e74c3c",
            "textAlign": "left",
            "fontWeight": "bold"
          },
          {
            "id": "print_date",
            "type": "date",
            "name": "打印日期",
            "x": 32,
            "y": 23,
            "width": 26,
            "height": 6,
            "rotation": 0,
            "opacity": 1,
            "visible": true,
            "locked": false,
            "zIndex": 4,
            "dateValue": "${currentDate}",
            "dateFormat": "YYYY/MM/DD",
            "fontSize": 4,
            "fontFamily": "Microsoft YaHei, Arial",
            "textColor": "#666666",
            "textAlign": "right"
          }
        ],
        "canvasConfig": {
          "width": 60,
          "height": 32,
          "unit": "mm",
          "zoom": 1,
          "showGrid": true,
          "showRuler": true,
          "showGuides": true
        }
      }
    },
    
    // ==================== 工业标签类 ====================
    {
      id: 'industrial-standard',
      name: '标准工业标签',
      description: '符合工业标准的产品标签，包含完整的产品信息和追溯码',
      category: '工业标签',
      config: {
        "_type": "design-config",
        "_version": "1.0",
        "components": [
          {
            "id": "company_header",
            "type": "text",
            "name": "公司标题",
            "x": 2,
            "y": 2,
            "width": 96,
            "height": 6,
            "rotation": 0,
            "opacity": 1,
            "visible": true,
            "locked": false,
            "zIndex": 1,
            "content": "${companyName}",
            "fontSize": 5,
            "fontFamily": "Microsoft YaHei, Arial",
            "textColor": "#2c3e50",
            "textAlign": "center",
            "fontWeight": "bold"
          },
          {
            "id": "product_info_table",
            "type": "table",
            "name": "产品信息表",
            "x": 2,
            "y": 10,
            "width": 96,
            "height": 28,
            "rotation": 0,
            "opacity": 1,
            "visible": true,
            "locked": false,
            "zIndex": 2,
            "rows": 4,
            "cols": 4,
            "borderWidth": 1,
            "borderColor": "#000000",
            "fontSize": 7,
            "fontFamily": "Microsoft YaHei, Arial",
            "textColor": "#000000",
            "cellPadding": 2,
            "tableData": [
              [
                {
                  "content": "产品信息",
                  "type": "text",
                  "fontSize": 8,
                  "textColor": "#ffffff",
                  "backgroundColor": "#2c3e50",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 4
                }
              ],
              [
                {
                  "content": "编码",
                  "type": "text",
                  "fontSize": 7,
                  "textColor": "#000000",
                  "backgroundColor": "#f8f9fa",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${productCode}",
                  "type": "text",
                  "fontSize": 7,
                  "textColor": "#000000",
                  "textAlign": "left",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${productCode}",
                  "type": "qrcode",
                  "fontSize": 7,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 3,
                  "colspan": 2,
                  "qrcodeErrorLevel": "M"
                }
              ],
              [
                {
                  "content": "名称",
                  "type": "text",
                  "fontSize": 7,
                  "textColor": "#000000",
                  "backgroundColor": "#f8f9fa",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${productName}",
                  "type": "text",
                  "fontSize": 7,
                  "textColor": "#000000",
                  "textAlign": "left",
                  "rowspan": 1,
                  "colspan": 1
                }
              ],
              [
                {
                  "content": "批次",
                  "type": "text",
                  "fontSize": 7,
                  "textColor": "#000000",
                  "backgroundColor": "#f8f9fa",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${batchNumber}",
                  "type": "text",
                  "fontSize": 7,
                  "textColor": "#000000",
                  "textAlign": "left",
                  "rowspan": 1,
                  "colspan": 1
                }
              ]
            ]
          },

          {
            "id": "print_timestamp",
            "type": "date",
            "name": "打印时间",
            "x": 2,
            "y": 40,
            "width": 96,
            "height": 8,
            "rotation": 0,
            "opacity": 1,
            "visible": true,
            "locked": false,
            "zIndex": 4,
            "dateValue": "${currentDateTime}",
            "dateFormat": "YYYY-MM-DD HH:mm",
            "fontSize": 4,
            "fontFamily": "Microsoft YaHei, Arial",
            "textColor": "#666666",
            "textAlign": "center"
          }
        ],
        "canvasConfig": {
          "width": 100,
          "height": 50,
          "unit": "mm",
          "zoom": 1,
          "showGrid": true,
          "showRuler": true,
          "showGuides": true
        }
      }
    },

    // ==================== 物流标签类 ====================
    {
      id: 'express-shipping',
      name: '快递物流标签',
      description: '标准快递标签，包含收发件人信息、物流条码和追踪二维码',
      category: '物流标签',
      config: {
        "_type": "design-config",
        "_version": "1.0",
        "components": [
          {
            "id": "express_title",
            "type": "text",
            "name": "快递标题",
            "x": 2,
            "y": 2,
            "width": 96,
            "height": 8,
            "rotation": 0,
            "opacity": 1,
            "visible": true,
            "locked": false,
            "zIndex": 1,
            "content": "快递运单",
            "fontSize": 7,
            "fontFamily": "Microsoft YaHei, Arial",
            "textColor": "#2c3e50",
            "textAlign": "center",
            "fontWeight": "bold"
          },
          {
            "id": "shipping_info_table",
            "type": "table",
            "name": "物流信息表",
            "x": 2,
            "y": 12,
            "width": 96,
            "height": 34,
            "rotation": 0,
            "opacity": 1,
            "visible": true,
            "locked": false,
            "zIndex": 2,
            "rows": 7,
            "cols": 4,
            "borderWidth": 1,
            "borderColor": "#000000",
            "fontSize": 7,
            "fontFamily": "Microsoft YaHei, Arial",
            "textColor": "#000000",
            "cellPadding": 2,
            "tableData": [
              [
                {
                  "content": "发件人信息",
                  "type": "text",
                  "fontSize": 8,
                  "textColor": "#ffffff",
                  "backgroundColor": "#3498db",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 3
                },
                {
                  "content": "${trackingNumber}",
                  "type": "qrcode",
                  "fontSize": 7,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 6,
                  "colspan": 1,
                  "qrcodeErrorLevel": "M"
                }
              ],
              [
                {
                  "content": "姓名",
                  "type": "text",
                  "fontSize": 7,
                  "textColor": "#000000",
                  "backgroundColor": "#ecf0f1",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${senderName}",
                  "type": "text",
                  "fontSize": 7,
                  "textColor": "#000000",
                  "textAlign": "left",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${senderPhone}",
                  "type": "text",
                  "fontSize": 7,
                  "textColor": "#000000",
                  "textAlign": "left",
                  "rowspan": 1,
                  "colspan": 1
                }
              ],
              [
                {
                  "content": "地址",
                  "type": "text",
                  "fontSize": 7,
                  "textColor": "#000000",
                  "backgroundColor": "#ecf0f1",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${senderAddress}",
                  "type": "text",
                  "fontSize": 7,
                  "textColor": "#000000",
                  "textAlign": "left",
                  "rowspan": 1,
                  "colspan": 2
                }
              ],
              [
                {
                  "content": "收件人信息",
                  "type": "text",
                  "fontSize": 8,
                  "textColor": "#ffffff",
                  "backgroundColor": "#e74c3c",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 3
                }
              ],
              [
                {
                  "content": "姓名",
                  "type": "text",
                  "fontSize": 7,
                  "textColor": "#000000",
                  "backgroundColor": "#ecf0f1",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${receiverName}",
                  "type": "text",
                  "fontSize": 7,
                  "textColor": "#000000",
                  "textAlign": "left",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${receiverPhone}",
                  "type": "text",
                  "fontSize": 7,
                  "textColor": "#000000",
                  "textAlign": "left",
                  "rowspan": 1,
                  "colspan": 1
                }
              ],
              [
                {
                  "content": "地址",
                  "type": "text",
                  "fontSize": 7,
                  "textColor": "#000000",
                  "backgroundColor": "#ecf0f1",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${receiverAddress}",
                  "type": "text",
                  "fontSize": 7,
                  "textColor": "#000000",
                  "textAlign": "left",
                  "rowspan": 1,
                  "colspan": 2
                }
              ],
              [
                {
                  "content": "发货日期",
                  "type": "text",
                  "fontSize": 7,
                  "textColor": "#000000",
                  "backgroundColor": "#f39c12",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${currentDate}",
                  "type": "text",
                  "fontSize": 7,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 3
                }
              ]
            ]
          },
          {
            "id": "tracking_barcode",
            "type": "barcode",
            "name": "物流条码",
            "x": 2,
            "y": 47,
            "width": 96,
            "height": 12,
            "rotation": 0,
            "opacity": 1,
            "visible": true,
            "locked": false,
            "zIndex": 6,
            "content": "${trackingNumber}",
            "barcodeType": "CODE128",
            "showText": true,
            "fontSize": 5
          }
        ],
        "canvasConfig": {
          "width": 100,
          "height": 60,
          "unit": "mm",
          "zoom": 1,
          "showGrid": true,
          "showRuler": true,
          "showGuides": true
        }
      }
    },

    // ==================== 食品标签类 ====================
    {
      id: 'food-safety-label',
      name: '食品安全标签',
      description: '食品安全标签，包含营养信息、保质期和安全认证',
      category: '食品标签',
      config: {
        "_type": "design-config",
        "_version": "1.0",
        "components": [
          {
            "id": "food_name",
            "type": "text",
            "name": "食品名称",
            "x": 2,
            "y": 2,
            "width": 56,
            "height": 8,
            "rotation": 0,
            "opacity": 1,
            "visible": true,
            "locked": false,
            "zIndex": 1,
            "content": "${foodName}",
            "fontSize": 5.5,
            "fontFamily": "Microsoft YaHei, Arial",
            "textColor": "#2c3e50",
            "textAlign": "center",
            "fontWeight": "bold"
          },
          {
            "id": "nutrition_safety_table",
            "type": "table",
            "name": "营养与安全信息",
            "x": 2,
            "y": 12,
            "width": 56,
            "height": 20,
            "rotation": 0,
            "opacity": 1,
            "visible": true,
            "locked": false,
            "zIndex": 2,
            "rows": 5,
            "cols": 3,
            "borderWidth": 1,
            "borderColor": "#000000",
            "fontSize": 6.5,
            "fontFamily": "Microsoft YaHei, Arial",
            "textColor": "#000000",
            "cellPadding": 2,
            "tableData": [
              [
                {
                  "content": "营养成分表",
                  "type": "text",
                  "fontSize": 7,
                  "textColor": "#ffffff",
                  "backgroundColor": "#27ae60",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 2
                },
                {
                  "content": "${safetyCode}",
                  "type": "qrcode",
                  "fontSize": 6.5,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 5,
                  "colspan": 1,
                  "qrcodeErrorLevel": "M"
                }
              ],
              [
                {
                  "content": "热量",
                  "type": "text",
                  "fontSize": 6.5,
                  "textColor": "#000000",
                  "backgroundColor": "#ecf0f1",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${calories}kcal",
                  "type": "text",
                  "fontSize": 6.5,
                  "textColor": "#e74c3c",
                  "textAlign": "right",
                  "rowspan": 1,
                  "colspan": 1
                }
              ],
              [
                {
                  "content": "蛋白质",
                  "type": "text",
                  "fontSize": 6.5,
                  "textColor": "#000000",
                  "backgroundColor": "#ecf0f1",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${protein}g",
                  "type": "text",
                  "fontSize": 6.5,
                  "textColor": "#000000",
                  "textAlign": "right",
                  "rowspan": 1,
                  "colspan": 1
                }
              ],
              [
                {
                  "content": "脂肪",
                  "type": "text",
                  "fontSize": 6.5,
                  "textColor": "#000000",
                  "backgroundColor": "#ecf0f1",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${fat}g",
                  "type": "text",
                  "fontSize": 6.5,
                  "textColor": "#000000",
                  "textAlign": "right",
                  "rowspan": 1,
                  "colspan": 1
                }
              ],
              [
                {
                  "content": "碳水化合物",
                  "type": "text",
                  "fontSize": 6.5,
                  "textColor": "#000000",
                  "backgroundColor": "#ecf0f1",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${carbs}g",
                  "type": "text",
                  "fontSize": 6.5,
                  "textColor": "#000000",
                  "textAlign": "right",
                  "rowspan": 1,
                  "colspan": 1
                }
              ]
            ]
          },
          {
            "id": "date_info",
            "type": "table",
            "name": "日期信息",
            "x": 2,
            "y": 34,
            "width": 56,
            "height": 8,
            "rotation": 0,
            "opacity": 1,
            "visible": true,
            "locked": false,
            "zIndex": 4,
            "rows": 1,
            "cols": 2,
            "borderWidth": 1,
            "borderColor": "#000000",
            "fontSize": 6.5,
            "fontFamily": "Microsoft YaHei, Arial",
            "textColor": "#000000",
            "tableData": [
              [
                {
                  "content": "生产日期: ${productionDate}",
                  "type": "text",
                  "fontSize": 6.5,
                  "textColor": "#000000",
                  "textAlign": "left"
                },
                {
                  "content": "保质期至: ${expiryDate}",
                  "type": "text",
                  "fontSize": 6.5,
                  "textColor": "#000000",
                  "textAlign": "right"
                }
              ]
            ]
          },
          {
            "id": "food_barcode",
            "type": "barcode",
            "name": "食品条码",
            "x": 2,
            "y": 42,
            "width": 56,
            "height": 10,
            "rotation": 0,
            "opacity": 1,
            "visible": true,
            "locked": false,
            "zIndex": 5,
            "content": "${foodCode}",
            "barcodeType": "EAN13",
            "showText": true,
            "fontSize": 4
          }
        ],
        "canvasConfig": {
          "width": 60,
          "height": 54,
          "unit": "mm",
          "zoom": 1,
          "showGrid": true,
          "showRuler": true,
          "showGuides": true
        }
      }
    },

    {
      id: 'advanced-table-label',
      name: '高级表格标签',
      description: '支持单元格合并、条形码和二维码的高级表格标签',
      category: '测试模板',
      config: {
        "_type": "design-config",
        "_version": "1.0",
        "components": [
          {
            "id": "advanced_table",
            "type": "table",
            "name": "产品信息表格",
            "x": 5,
            "y": 5,
            "width": 90,
            "height": 50,
            "rotation": 0,
            "opacity": 1,
            "visible": true,
            "locked": false,
            "zIndex": 1,
            "rows": 7,
            "cols": 4,
            "borderWidth": 1,
            "borderColor": "#000000",
            "fontSize": 10,
            "fontFamily": "Microsoft YaHei, Arial",
            "textColor": "#000000",
            "cellPadding": 2,
            "tableData": [
              [
                {
                  "content": "编码",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${productCode}",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 2
                },
                {
                  "content": "${productCode}",
                  "type": "qrcode",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 4,
                  "colspan": 1,
                  "qrcodeErrorLevel": "M"
                }
              ],
              [
                {
                  "content": "描述",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${productDescription}",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "left",
                  "rowspan": 1,
                  "colspan": 2
                }
              ],
              [
                {
                  "content": "条码",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${productBarcode}",
                  "type": "barcode",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 2,
                  "barcodeFormat": "CODE128",
                  "displayValue": true
                }
              ],
              [
                {
                  "content": "批号",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${batchNumber}",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 2
                }
              ],
              [
                {
                  "content": "供应商",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${supplierCode}",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${supplierName}",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "left",
                  "rowspan": 1,
                  "colspan": 2
                }
              ],
              [
                {
                  "content": "数量",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${quantity}",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "单位",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${unit}",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                }
              ],
              [
                {
                  "content": "箱号",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${boxNumber}",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "颜色",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${color}",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                }
              ]
            ]
          }
        ],
        "canvasConfig": {
          "width": 100,
          "height": 60,
          "unit": "mm",
          "zoom": 1,
          "showGrid": true,
          "showRuler": true,
          "showGuides": true
        }
      }
    },

    // ==================== 测试模板类 ====================
    {
      id: 'simple-table-test',
      name: '简单表格测试',
      description: '测试基本表格功能',
      category: '测试模板',
      config: {
        "_type": "design-config",
        "_version": "1.0",
        "components": [
          {
            "id": "simple-table",
            "type": "table",
            "name": "简单表格",
            "x": 5,
            "y": 5,
            "width": 50,
            "height": 20,
            "rotation": 0,
            "opacity": 1,
            "zIndex": 1,
            "locked": false,
            "visible": true,
            "rows": 2,
            "cols": 2,
            "borderWidth": 1,
            "borderColor": "#000000",
            "fontSize": 10,
            "fontFamily": "Microsoft YaHei, Arial",
            "textColor": "#000000",
            "cellPadding": 2,
            "tableData": [
              [
                {
                  "content": "标题1",
                  "type": "text"
                },
                {
                  "content": "标题2",
                  "type": "text"
                }
              ],
              [
                {
                  "content": "内容1",
                  "type": "text"
                },
                {
                  "content": "内容2",
                  "type": "text"
                }
              ]
            ]
          }
        ],
        "canvasConfig": {
          "width": 60,
          "height": 30,
          "unit": "mm",
          "zoom": 1,
          "showGrid": true,
          "showRuler": true,
          "showGuides": true
        }
      }
    },
    
    {
      id: 'simple-barcode-test',
      name: '条码测试模板',
      description: '测试条形码和二维码在表格中的显示',
      category: '测试模板',
      config: {
        "_type": "design-config",
        "_version": "1.0",
        "components": [
          {
            "id": "test-table",
            "type": "table",
            "name": "测试表格",
            "x": 5,
            "y": 5,
            "width": 70,
            "height": 30,
            "rotation": 0,
            "opacity": 1,
            "zIndex": 1,
            "locked": false,
            "visible": true,
            "rows": 2,
            "cols": 2,
            "borderWidth": 1,
            "borderColor": "#000000",
            "fontSize": 10,
            "fontFamily": "Microsoft YaHei, Arial",
            "textColor": "#000000",
            "cellPadding": 2,
            "tableData": [
              [
                {
                  "content": "条形码",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "1234567890123",
                  "type": "barcode",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1,
                  "barcodeFormat": "CODE128",
                  "displayValue": true
                }
              ],
              [
                {
                  "content": "二维码",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "https://example.com",
                  "type": "qrcode",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1,
                  "qrcodeErrorLevel": "M"
                }
              ]
            ]
          }
        ],
        "canvasConfig": {
          "width": 80,
          "height": 40,
          "unit": "mm",
          "zoom": 1,
          "showGrid": true,
          "showRuler": true,
          "showGuides": true
        }
      }
    },
    
    {
      id: 'qrcode-rowspan-test',
      name: '二维码跨行测试',
      description: '专门测试二维码跨行合并功能',
      category: '测试模板',
      config: {
        "_type": "design-config",
        "_version": "1.0",
        "components": [
          {
            "id": "qrcode-rowspan-table",
            "type": "table",
            "name": "二维码跨行表格",
            "x": 5,
            "y": 5,
            "width": 80,
            "height": 40,
            "rotation": 0,
            "opacity": 1,
            "zIndex": 1,
            "locked": false,
            "visible": true,
            "rows": 3,
            "cols": 3,
            "borderWidth": 1,
            "borderColor": "#000000",
            "fontSize": 10,
            "fontFamily": "Microsoft YaHei, Arial",
            "textColor": "#000000",
            "cellPadding": 2,
            "tableData": [
              [
                {
                  "content": "编码",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "000000003030201234",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "000000003030201234",
                  "type": "qrcode",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 3,
                  "colspan": 1,
                  "qrcodeErrorLevel": "M"
                }
              ],
              [
                {
                  "content": "描述",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "活塞4J/S32-175GT15-101",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                }
              ],
              [
                {
                  "content": "批号",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "B20241219001",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                }
              ]
            ]
          }
        ],
        "canvasConfig": {
          "width": 90,
          "height": 50,
          "unit": "mm",
          "zoom": 1,
          "showGrid": true,
          "showRuler": true,
          "showGuides": true
        }
      }
    },
    
    {
      id: 'rowspan-test',
      name: '跨行合并测试',
      description: '测试表格单元格跨行合并功能',
      category: '测试模板',
      config: {
        "_type": "design-config",
        "_version": "1.0",
        "components": [
          {
            "id": "rowspan-table",
            "type": "table",
            "name": "跨行测试表格",
            "x": 5,
            "y": 5,
            "width": 60,
            "height": 40,
            "rotation": 0,
            "opacity": 1,
            "zIndex": 1,
            "locked": false,
            "visible": true,
            "rows": 3,
            "cols": 3,
            "borderWidth": 1,
            "borderColor": "#000000",
            "fontSize": 10,
            "fontFamily": "Microsoft YaHei, Arial",
            "textColor": "#000000",
            "cellPadding": 2,
            "tableData": [
              [
                {
                  "content": "标题1",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "标题2",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "https://example.com/qr",
                  "type": "qrcode",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 3,
                  "colspan": 1,
                  "qrcodeErrorLevel": "M"
                }
              ],
              [
                {
                  "content": "内容1",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "内容2",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                }
              ],
              [
                {
                  "content": "底部1",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "底部2",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                }
              ]
            ]
          }
        ],
        "canvasConfig": {
          "width": 70,
          "height": 50,
          "unit": "mm",
          "zoom": 1,
          "showGrid": true,
          "showRuler": true,
          "showGuides": true
        }
      }
    },

    // ==================== 综合标签类 ====================
    {
      id: 'comprehensive-product-label',
      name: '综合产品标签',
      description: '展示单元格合并功能的综合产品标签，包含完整信息和多种码制',
      category: '综合标签',
      config: {
        "_type": "design-config",
        "_version": "1.0",
        "components": [
          {
            "id": "comprehensive_table",
            "type": "table",
            "name": "综合信息表",
            "x": 5,
            "y": 5,
            "width": 90,
            "height": 50,
            "rotation": 0,
            "opacity": 1,
            "visible": true,
            "locked": false,
            "zIndex": 1,
            "rows": 6,
            "cols": 5,
            "borderWidth": 1,
            "borderColor": "#000000",
            "fontSize": 8,
            "fontFamily": "Microsoft YaHei, Arial",
            "textColor": "#000000",
            "cellPadding": 2,
            "tableData": [
              [
                {
                  "content": "${companyName} - 产品标签",
                  "type": "text",
                  "fontSize": 10,
                  "textColor": "#ffffff",
                  "backgroundColor": "#2c3e50",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 5
                }
              ],
              [
                {
                  "content": "产品编码",
                  "type": "text",
                  "fontSize": 8,
                  "textColor": "#000000",
                  "backgroundColor": "#ecf0f1",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${productCode}",
                  "type": "text",
                  "fontSize": 8,
                  "textColor": "#000000",
                  "textAlign": "left",
                  "rowspan": 1,
                  "colspan": 2
                },
                {
                  "content": "${productCode}",
                  "type": "qrcode",
                  "fontSize": 8,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 4,
                  "colspan": 2,
                  "qrcodeErrorLevel": "M"
                }
              ],
              [
                {
                  "content": "产品名称",
                  "type": "text",
                  "fontSize": 8,
                  "textColor": "#000000",
                  "backgroundColor": "#ecf0f1",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${productName}",
                  "type": "text",
                  "fontSize": 8,
                  "textColor": "#000000",
                  "textAlign": "left",
                  "rowspan": 1,
                  "colspan": 2
                }
              ],
              [
                {
                  "content": "规格型号",
                  "type": "text",
                  "fontSize": 8,
                  "textColor": "#000000",
                  "backgroundColor": "#ecf0f1",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${specification}",
                  "type": "text",
                  "fontSize": 8,
                  "textColor": "#000000",
                  "textAlign": "left",
                  "rowspan": 1,
                  "colspan": 2
                }
              ],
              [
                {
                  "content": "生产批次",
                  "type": "text",
                  "fontSize": 8,
                  "textColor": "#000000",
                  "backgroundColor": "#ecf0f1",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "批次: ${batchNumber}",
                  "type": "text",
                  "fontSize": 8,
                  "textColor": "#000000",
                  "textAlign": "left",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "日期: ${productionDate}",
                  "type": "text",
                  "fontSize": 8,
                  "textColor": "#000000",
                  "textAlign": "left",
                  "rowspan": 1,
                  "colspan": 1
                }
              ],
              [
                {
                  "content": "条形码",
                  "type": "text",
                  "fontSize": 8,
                  "textColor": "#000000",
                  "backgroundColor": "#f39c12",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 1
                },
                {
                  "content": "${productBarcode}",
                  "type": "barcode",
                  "fontSize": 8,
                  "textColor": "#000000",
                  "textAlign": "center",
                  "rowspan": 1,
                  "colspan": 4,
                  "barcodeFormat": "CODE128",
                  "displayValue": true
                }
              ]
            ]
          }
        ],
        "canvasConfig": {
          "width": 100,
          "height": 60,
          "unit": "mm",
          "zoom": 1,
          "showGrid": true,
          "showRuler": true,
          "showGuides": true
        }
      }
    },

    // ==================== 迷你标签类 ====================
    {
      id: 'mini-price-tag',
      name: '迷你价格标签',
      description: '超小尺寸价格标签，适用于珠宝、小商品等',
      category: '迷你标签',
      config: {
        "_type": "design-config",
        "_version": "1.0",
        "components": [
          {
            "id": "mini_price",
            "type": "price",
            "name": "价格",
            "x": 1,
            "y": 1,
            "width": 18,
            "height": 6,
            "rotation": 0,
            "opacity": 1,
            "visible": true,
            "locked": false,
            "zIndex": 1,
            "price": "${price}",
            "originalPrice": "",
            "currency": "CNY",
            "decimals": 2,
            "useThousandSeparator": false,
            "showOriginalPrice": false,
            "showDiscount": false,
            "discountFormat": "percent",
            "fontSize": 4,
            "fontFamily": "Microsoft YaHei, Arial",
            "textColor": "#e74c3c",
            "textAlign": "center",
            "fontWeight": "bold"
          },
          {
            "id": "mini_code",
            "type": "text",
            "name": "商品编码",
            "x": 1,
            "y": 8,
            "width": 18,
            "height": 4,
            "rotation": 0,
            "opacity": 1,
            "visible": true,
            "locked": false,
            "zIndex": 2,
            "content": "${itemCode}",
            "fontSize": 2.5,
            "fontFamily": "Microsoft YaHei, Arial",
            "textColor": "#666666",
            "textAlign": "center"
          },
          {
            "id": "mini_date",
            "type": "date",
            "name": "日期",
            "x": 1,
            "y": 13,
            "width": 18,
            "height": 3,
            "rotation": 0,
            "opacity": 1,
            "visible": true,
            "locked": false,
            "zIndex": 3,
            "dateValue": "${currentDate}",
            "dateFormat": "MM/DD",
            "fontSize": 2,
            "fontFamily": "Microsoft YaHei, Arial",
            "textColor": "#999999",
            "textAlign": "center"
          }
        ],
        "canvasConfig": {
          "width": 20,
          "height": 18,
          "unit": "mm",
          "zoom": 1,
          "showGrid": true,
          "showRuler": true,
          "showGuides": true
        }
      }
    }
  ])

  // 加载预设模板
  const loadPreset = (presetId: string) => {
    const preset = presets.value.find(p => p.id === presetId)
    if (!preset) {
      message.error('模板不存在')
      return false
    }

    try {
      // 清空当前设计
      designStore.clearCanvas()
      
      // 加载模板配置
      const config = preset.config
      
      // 加载组件
      if (config.components) {
        config.components.forEach((component: any) => {
          designStore.addComponent({ ...component })
        })
      }
      
      // 加载画布配置
      if (config.canvasConfig) {
        designStore.updateCanvasConfig(config.canvasConfig)
      }
      
      message.success(`已加载模板：${preset.name}`)
      return true
    } catch (error) {
      console.error('加载模板失败:', error)
      message.error('加载模板失败')
      return false
    }
  }

  // 获取分类列表
  const getCategories = () => {
    try {
      const categories = [...new Set(presets.value.map(p => p.category).filter(Boolean))]
      return categories
    } catch (error) {
      console.error('获取分类失败:', error)
      return []
    }
  }

  // 根据分类获取模板
  const getPresetsByCategory = (category: string) => {
    try {
      if (!category) return []
      return presets.value.filter(p => p.category === category)
    } catch (error) {
      console.error('获取模板失败:', error)
      return []
    }
  }

  return {
    presets,
    loadPreset,
    getCategories,
    getPresetsByCategory
  }
}