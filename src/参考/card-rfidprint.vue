<template>
    <div>
        <el-dialog title="打印选择" :close-on-click-modal="false" :visible.sync="printVisable" width="30%"
            style="margin-top: 0px;" append-to-body>
            <div class="" style="margin: 15px 0 0 15px;">
                <div style="margin: 5px 0;">
                    <el-button type="primary" size="mini" @click="statusLabel">打印机状态</el-button>
                </div>
                <div style="margin: 5px 0;">
                    <el-button type="primary" size="mini" @click="print('rfid','65*35')">RFID打印(65*35)</el-button>
                    <el-button type="primary" size="mini" @click="print('normal','65*35')">普通打印(65*35)</el-button>
                </div>
                <!-- <div style="width: 100%; margin: 5px 0; display: flex; flex-direction: row;">
                    <el-input style="width: 200px;" type="text" size="mini" v-model="serialNumber" placeholder="请输入数字">流水号打印(65*35)</el-input>
                    <el-button type="primary" size="mini" style="margin-left: 20px;" @click="print('serial','0')">流水号打印</el-button>
                </div> -->
            </div>
            <div style="margin: 15px 0 0 15px; font-size: 14px;" :style="{ color: printerState == true ? 'green' : 'red' }">
                {{ printerStateCon }}
            </div>
            <div slot="footer" class="dialog-footer">
                <el-button size="mini" type="primary" @click="printVisable = false">取消</el-button>
            </div>
        </el-dialog>
        <el-dialog title="打印进度" :close-on-click-modal="false" :visible.sync="progressVisable" width="30%"
            style="margin-top: 0px;" append-to-body>
            <div>
                <div style="margin-top: 30px; display: flex; flex-direction: row; align-items: center;">
                    <div class="progress-bar">
                        <div class="bg"></div>
                        <div class="bar" :style="{ width: progress + '%' }"></div>
                    </div>
                    <div class="label">{{ Math.trunc(progress) }}%</div>
                </div>
                <div style="margin-top: 10px; font-size: 14px;">
                    {{ progressCon }}
                </div>
            </div>
            <div slot="footer" class="dialog-footer">
                <el-button size="mini" type="primary" @click="cancelPrint()">取消打印</el-button>
            </div>
        </el-dialog>
        <el-dialog title="错误提示" :close-on-click-modal="false" :visible.sync="valueNullShow" width="30%"
            style="margin-top: 0px;" append-to-body>
            <div>
                <div style="margin-top: 20px; font-size: 14px;">
                    请检查资产名称、资产编码、入账日期是否为空，若不为空请刷新页面！
                </div>
            </div>
            <div slot="footer" class="dialog-footer">
                <el-button size="mini" type="primary" @click="valueNullShow = false">关闭</el-button>
            </div>
        </el-dialog>
    </div>
</template>

<script>
import ZPL_JSSDK from "@/assets/js/rfid_js/ZPL_JSSdk0.0.0.3.js"
import baseData from "@/util/basedata";
export default {
    name: "rfidprint",
    components: {},
    data() {
        return {
            ipValue: "127.0.0.1",
            portValue: "9099",
            modelValue: "L42 PRO",
            selectValue: "USB",
            //请输入描述符
            tagValue: "",
            //请输入打印机端口
            tagportValue: "",

            timeout: 3000,
            g_tasks: [],
            //连接测试仪器,获取数据
            noSupportMessage: "Your browser cannot support WebSocket!",
            ws: {},
            isconnecting: false,
            isconnected: false,


            printerState: false,
            printerStateCon: "",
            printVisable: false,
            labelwh: '',
            running: true,
            printList: [],
            progressVisable: false,
            progressCon: "正在打印中...",
            progress: 0,
            progressLength:0,

            serialNumber:"",
            valueNullShow: false
        };
    },
    watch: {
        g_tasks(newval, oldval) { 
            this.start(newval.length)
        },
    },
    created() {
        this.getSelectData()
        this.statusLabel()
    },
    mounted() {
        window.pushData = this.pushData;
    },
    methods: {

        getSelectData(){
            var materD = this.$parent.getData();
            if (!materD || materD.length == 0) {
                this.$notify({
                    title: "打印失败",
                    message: "请至少选择一行进行打印！",
                    type: "warning",
                    duration: 2000
                });
                return;
            }else{
                this.printVisable = true
            }
        },

        //连接服务器
        connect() {
            var that = this
            if (that.isconnecting || that.isconnected)
                return false;

            let ip = that.ipValue
            var port = that.portValue
            var timeout = this.timeout;
            var tag = that.tagValue
            var tag_port = that.tagportValue

            var support = "MozWebSocket" in window ? 'MozWebSocket' : ("WebSocket" in window ? 'WebSocket' : null);

            if (support == null) {
                alert("* " + noSupportMessage + "<br/>");//提示错误信息
                return false;
            }

            console.log("服务器连接中！......");

            // 创建一个新连接
            that.ws = new window[support]('ws://' + ip + ':' + port);

            //that.ws._create_default_https_context = that.ws._create_unverified_context

            that.ws.onerror = function (e) {
                that.isconnecting = false;
                alert("网络连接服务失败!" + e);
            }

            that.ws.onclose = function (e) {
                that.isconnecting = false;
                that.isconnected = false;
                // alert("网络关闭，错误码:" + e.code);
                //that.ws.close();
            }

            //连接建立之后
            that.ws.onopen = function () {
                console.log("连接已建立!");
                that.isconnecting = false;
                that.isconnected = true;
                that.goon();
            };

            // 返回数据处理
            that.ws.onmessage = function (evt) {
                var obj = JSON.parse(evt.data);
                //状态
                console.log("--------------evt")
                if (obj.code == 0
                    && obj.fun != ''
                    && obj.fun == 'ZPL_GetPrinterStatus') {
                    var str = "";
                    for (var i = 0; i < obj.data.length; i++) {
                        if (obj.data[i].name == "ZPL_STATE_NORMAL") {
                            if (obj.data[i].value == 1) {
                                // alert("正常");
                                that.printerState = true
                                that.printerStateCon = '打印机状态正常！'
                                return;
                            }
                        }
                        if (obj.data[i].name == "ZPL_STATE_HIGHT_TEMP") {
                            if (obj.data[i].value == 1) {
                                str += "高温;"
                            }
                        }
                        if (obj.data[i].name == "ZPL_STATE_STANDBY") {
                            if (obj.data[i].value == 1) {
                                str += "待机;"
                            }
                        }
                        if (obj.data[i].name == "ZPL_STATE_PRINTING") {
                            if (obj.data[i].value == 1) {
                                str += "打印中;"
                            }
                        }
                        if (obj.data[i].name == "ZPL_STATE_TOF_ERROR") {
                            if (obj.data[i].value == 1) {
                                str += "标签定位异常;"
                            }
                        }
                        if (obj.data[i].name == "ZPL_STATE_LABEL_END") {
                            if (obj.data[i].value == 1) {
                                str += "纸用尽;"
                            }
                        }
                        if (obj.data[i].name == "ZPL_STATE_RIBBON_END") {
                            if (obj.data[i].value == 1) {
                                str += "碳带用尽;"
                            }
                        }
                        if (obj.data[i].name == "ZPL_STATE_LABEL_SEIZING") {
                            if (obj.data[i].value == 1) {
                                str += "卡纸;"
                            }
                        }
                        if (obj.data[i].name == "STATE_LABEL_JUMPPING") {
                            if (obj.data[i].value == 1) {
                                str += "跳标;"
                            }
                        }
                        if (obj.data[i].name == "ZPL_STATE_LABEL_CALIBRATING") {
                            if (obj.data[i].value == 1) {
                                str += "标签学习中;"
                            }
                        }
                        if (obj.data[i].name == "ZPL_STATE_CUTTER_ERROR") {
                            if (obj.data[i].value == 1) {
                                str += "切刀异常;"
                            }
                        }
                        if (obj.data[i].name == "ZPL_STATE_FORM_ERROR") {
                            if (obj.data[i].value == 1) {
                                str += "标签格式异常;"
                            }
                        }
                        if (obj.data[i].name == "ZPL_STATE_MEMORY_WRITE_ERROR") {
                            if (obj.data[i].value == 1) {
                                str += "记忆体写入异常;"
                            }
                        }
                        if (obj.data[i].name == "ZPL_STATE_ILLEGAL_COMMAND") {
                            if (obj.data[i].value == 1) {
                                str += "非法指令;"
                            }
                        }
                        if (obj.data[i].name == "ZPL_STATE_COVER_OPEN") {
                            if (obj.data[i].value == 1) {
                                str += "盒盖未到位;"
                            }
                        }
                        if (obj.data[i].name == "ZPL_STATE_RIBBON_NEAR_END") {
                            if (obj.data[i].value == 1) {
                                str += "碳带将尽;"
                            }
                        }
                    }

                    alert(str);
                } else {
                    var msg = "返回信息：" + obj.msg;
                    if (obj.fun != '') {
                        msg += ("\r\n" + "返回数据：" + obj.data);
                    }

                    if(msg.includes("Please confirm the target printer is connected and power on")){
                        // alert(msg);
                        that.printerState = false
                        that.printerStateCon = "请确认打印机已连接并打开电源!"
                    }
                    
                }

                if (that.printerState == true && that.printList.length > 0) {
                    var item = that.printList[0]
                    that.printRecord(item.ZICHANBH, item.OLDID, item.OID)
                    that.printList.splice(0, 1);
                }

                that.goon();

                return obj;
            }

            that.isconnecting = true;

            return true;
        },
        //发送数据
        pushData(ip, port, data) {
            if (!this.isconnected) {
                console.log("连接尚未建立，发送失败！......");
                return;
            }

            this.ws.send(data);
        },
        //断开连接
        disconnectWebSocket() {
            if (this.ws) {
                this.ws.close();
                this.isconnected = false;
            }
        },

        //打印机状态
        statusLabel() {
            this.connect()
            var builder = new window.ZPL_JSSDK.Builder();

            builder.ZPL_GetPrinterStatus();
            this.hyprint(builder.getPrintData());
            return false;
        },


        goon() {
            //如果还存在任务，就继续发送
            console.log("--------------g_tasks")
            if (this.g_tasks.length > 0) {
                var proj = this.g_tasks[0];
                this.g_tasks.splice(0, 1);
                proj.print();
            }
            else {
                //断开连接
                if (this.printerState == true && this.printList.length > 0){
                    var item = this.printList[0]
                    this.printRecord(item.ZICHANBH, item.OLDID, item.OID)
                }
                this.disconnectWebSocket();
                // alert("所有任务发送完毕，网络即将断开!");
            }
        },


        hyprint(printdata) {
            //提取参数【旧的代码，保留】
            var ip = this.ipValue
            var port = this.portValue
            var timeout = this.timeout;
            var tag = this.tagValue
            var tag_port = this.tagportValue

            var model = this.modelValue
            var interfacePort = this.selectValue

            var printer = new window.ZPL_JSSDK.Printer(ip, model, timeout, port, interfacePort, tag, tag_port);
            printer.setPrintData(printdata);

            this.g_tasks.push(printer);

            this.connect();
        },

        // RFID标签打印
//         ZPL_Text(
//  xPos,
//  yPos,
//  fontNum,
// orientation,
//  fontWidth,
//  fontHeight,
//  text
//  )

//  ZPL_Text_Block(
//  xPos,
//  yPos,
//  fontNum,
// orientation,
//  fontWidth,
//  fontHeight,
//  textBlockWidth,
//  textBlockHeight,
//  text
//  )
        rfidprint(zichanmc,zichanbh,rfidzichanbh,department,pinpai,guigexh,rzrq,num) {
            var builder = new window.ZPL_JSSDK.Builder();

            builder.ZPL_StartFormat();
            builder.ZPL_SetPrintDarkness(20);
            builder.ZPL_SetLabelLength(780);
            builder.ZPL_GraphicBox(60, 24, 720, 360, 6, 0);
            builder.ZPL_SetChangeFontEncoding(14);
            // builder.ZPL_RfidCalibration();
            builder.ZPL_RfidWrite('A', 2, 64, 1, rfidzichanbh);
            builder.ZPL_RfidRead('A', 2, 64, 1, '', '');
            builder.ZPL_Text(84, 48, 16, 0, 30, 30, "资产名称：");
            builder.ZPL_Text_BlockEx(234, 48, 16, 0, 30, 30, 500, 3, 0, 12, 4, zichanmc);
            builder.ZPL_QRCode(538, 96+num, 0, 1, 6, 'M', 'M', 'A', zichanbh);
            builder.ZPL_Text_BlockEx(502, 270+num, 16, 0, 30, 30, 300, 2, 0, 12, 0, zichanbh)
            builder.ZPL_Text(84, 102+num, 16, 0, 30, 30, "使用部门：");
            builder.ZPL_Text(234, 102+num, 16, 0, 30, 30, department)
            builder.ZPL_Text(84, 156+num, 16, 0, 30, 30, "品牌：");
            builder.ZPL_Text(234, 156+num, 16, 0, 30, 30, pinpai)
            builder.ZPL_Text(84, 210+num, 16, 0, 30, 30, "规格型号：");
            builder.ZPL_Text(234, 210+num, 16, 0, 30, 30, guigexh)
            builder.ZPL_Text(84, 264+num, 16, 0, 30, 30, "入账日期：");
            builder.ZPL_Text(234, 264+num, 16, 0, 30, 30, rzrq)
            builder.ZPL_EndFormat();
            builder.ReadData(32, "");

            this.hyprint(builder.getPrintData());
            return false;
        },

        plainPrint(zichanmc,zichanbh,department,pinpai,guigexh,rzrq,num) {
            var builder = new window.ZPL_JSSDK.Builder();

            builder.ZPL_StartFormat();
            builder.ZPL_SetPrintDarkness(20);
            builder.ZPL_SetLabelLength(780);
            builder.ZPL_GraphicBox(60, 24, 720, 360, 6, 0);
            builder.ZPL_SetChangeFontEncoding(14);
            builder.ZPL_Text(84, 48, 16, 0, 30, 30, "资产名称：");
            builder.ZPL_Text_BlockEx(234, 48, 16, 0, 30, 30, 500, 3, 0, 12, 4, zichanmc);
            builder.ZPL_QRCode(538, 96+num, 0, 1, 6, 'M', 'M', 'A', zichanbh);
            builder.ZPL_Text_BlockEx(502, 270+num, 16, 0, 30, 30, 300, 2, 0, 12, 0, zichanbh)
            builder.ZPL_Text(84, 102+num, 16, 0, 30, 30, "使用部门：");
            builder.ZPL_Text(234, 102+num, 16, 0, 30, 30, department)
            builder.ZPL_Text(84, 156+num, 16, 0, 30, 30, "品牌：");
            builder.ZPL_Text(234, 156+num, 16, 0, 30, 30, pinpai)
            builder.ZPL_Text(84, 210+num, 16, 0, 30, 30, "规格型号：");
            builder.ZPL_Text(234, 210+num, 16, 0, 30, 30, guigexh)
            builder.ZPL_Text(84, 264+num, 16, 0, 30, 30, "入账日期：");
            builder.ZPL_Text(234, 264+num, 16, 0, 30, 30, rzrq)
            builder.ZPL_EndFormat();

            this.hyprint(builder.getPrintData());
            return false;
        },

        serialPrint(){
            var builder = new window.ZPL_JSSDK.Builder();

            builder.ZPL_StartFormat();
            builder.ZPL_SetPrintDarkness(20);
            builder.ZPL_SetLabelLength(780);
            builder.ZPL_GraphicBox(60, 24, 720, 360, 6, 0);
            builder.ZPL_SetChangeFontEncoding(14);

            builder.ZPL_EndFormat();

            this.hyprint(builder.getPrintData());
            return false;
        },

        // 多任务
        multitasks() {
            //多任务的方式有多种，可以在json格式里面包含多个任务，
            //这里的做法是多个任务分多次发送，在同一个连接里，最后一个任务发送完毕会自动检测断开连接，
            //中间如果连接断开了也会自动连上发送任务
            //具体情况请分析代码
            //连续发，数据量太大还是什么，下位机好像会裂开宕机？？

            return false;
        },

        //给后台传打印参数
        printRecord(zichanbh,oldid,oid){
            console.log("--------------printRecord")
            var params = {
                "ZICHANBH": zichanbh,
                "GUIGE": this.labelwh,
                "YINYONGKPHBSID": oldid,
                "YINYONGZCBSID": oid
            }
            http.$post("../asset-service/Barcodes/printRecord", params).then(res => {})
        },

        //开始打印
        start(val) {
            var progress = 1 - (val / this.progressLength)
            this.progress = 100 * progress
            if(this.progress == 100){
                if(this.running == true){
                    this.progressCon = "打印完成！"
                }else{
                    this.progressCon = "已取消打印！"
                }
            }
        },
        //取消打印
        cancelPrint(){
            this.running = false
            this.g_tasks = []
            this.goon();
        },

        //选择打印
        valid(materD) {
            for (var i = 0; i < materD.length; i++) {
                if (materD[i].ZICHANBH == undefined || materD[i].ZICHANBH == null || materD[i].ZICHANBH == '') {
                    this.$notify({
                        title: "打印失败",
                        message: "选中行中第" + (i + 1) + "行资产编号不可为空！",
                        type: "warning",
                        duration: 2000
                    });
                    return false;
                }
            }
            return true;
        },
        formatDate(date) {
            if (typeof date == 'number') {
                let tmp = new Date(date);
                let m = tmp.getMonth() + 1;
                let d = tmp.getDate();
                return tmp.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (d < 10 ? "0" : "") + d;
            }
            return "";
        },

        print(val1,val2) {
            var that = this;
            if(that.printerState == true){
                that.printerStateCon = '打印机状态正常！'
            }else{
                that.printerStateCon = "请确认打印机已连接并打开电源!"
            }
            var materD = that.$parent.getData();
            that.printList = that.$parent.getData();
            materD.forEach(item =>{
              if(/^\d+$/.test(item.QUDERQ)){
	              item.QUDERQ = Number(item.QUDERQ)
              }
              if(/^\d+$/.test(item.CAIWURZRQ)){
	              item.CAIWURZRQ = Number(item.CAIWURZRQ)
              }
              item.QUDERQ = that.formatDate(item.QUDERQ)
              item.CAIWURZRQ = that.formatDate(item.CAIWURZRQ)
            })

            if (!materD || materD.length == 0) {
                that.$notify({
                    title: "打印失败",
                    message: "请至少选择一行进行打印！",
                    type: "warning",
                    duration: 2000
                });
                return;
            }
            var isCard = true;
            var otherId;
            if (materD instanceof Array) {
                otherId = materD[0].BILLDEFINE;
                if (otherId && otherId != "") {
                    isCard = false;
                }
            } else {
                otherId = materD.BILLDEFINE;
                if (otherId && otherId != "") {
                    isCard = false;
                }
            }

            if (isCard && !this.valid(materD)) {
                return;
            }
            http.$get("barCode/list", { startIndex: 0, pageSize: 2, category: isCard ? 'card' : "bill", otherId: otherId }).then(async function (resq) {
                if (util.isSuccess(resq)) {
                    var tableData = resq.data.rows;
                    if (tableData.length > 0) {
                        if (isCard) {
                            that.progressLength = materD.length
                            for (var k = 0; k < materD.length; k++) {
                                let num = 0
                                let zichanmc = materD[k].ZICHANMC
                                if(zichanmc == undefined || zichanmc == null){
                                    zichanmc = ""
                                }
                                let zichanbh = materD[k].ZICHANBH
                                if(zichanbh == undefined || zichanbh == null){
                                    zichanbh = ""
                                }
                                let department = await baseData.getBaseDataValue('DEPARTMENT', materD[k].SHIYONG_GLBMID);
                                if (department == undefined) {
                                    department = ""
                                }
                                let pinpai = materD[k].PINPAI
                                if(pinpai == undefined || pinpai == null){
                                    pinpai = ""
                                }
                                let guigexh = materD[k].GUIGEXH
                                if(guigexh == undefined || guigexh == null){
                                    guigexh = ""
                                }
                                let rzrq = materD[k].CAIWURZRQ
                                if(rzrq == undefined || rzrq == null){
                                    rzrq = ""
                                }
                                that.labelwh = val2
                                if(that.printerState == true && val1 == 'rfid'){
                                    that.running = true
                                    that.printVisable = false
                                    let rfidzichanbh = zichanbh.substring(2)
                                    if(zichanmc == "" || zichanbh == "" || rzrq == "" || rzrq == null || rzrq == undefined){
                                        that.valueNullShow = true
                                    }else{
                                        that.valueNullShow = false
                                        that.progressVisable = true
                                        if(zichanmc.length > 16 && zichanmc.length < 24){
                                            num = 30
                                        }else if(zichanmc.length >= 24 && zichanmc.length < 40){
                                            num = 50
                                        }else if(zichanmc.length >= 40){
                                            num = 70
                                        }
                                        that.rfidprint(zichanmc,zichanbh,rfidzichanbh,department,pinpai,guigexh,rzrq,num)
                                    }
                                } else if(that.printerState == true && val1 == 'normal'){
                                    that.running = true
                                    that.printVisable = false
                                    if(zichanmc == "" || zichanbh == "" || rzrq == "" || rzrq == null || rzrq == undefined){
                                        that.valueNullShow = true
                                    }else{
                                        that.valueNullShow = false
                                        that.progressVisable = true
                                        if(zichanmc.length > 16 && zichanmc.length < 24){
                                            num = 30
                                        }else if(zichanmc.length >= 24 && zichanmc.length < 40){
                                            num = 50
                                        }else if(zichanmc.length >= 40){
                                            num = 70
                                        }
                                        that.plainPrint(zichanmc,zichanbh,department,pinpai,guigexh,rzrq,num)
                                    }
                                } else if(that.printerState == true && val1 == 'serial'){
                                    that.running = true
                                    that.printVisable = false
                                    that.progressVisable = true
                                    that.serialPrint()
                                }
                            }
                        } else if (resq.data.isCard) {
                            var subData = that.$parent.getDetailCheckData();
                            let OLDIDList = [];
                            for (let i = 0; i < subData.length; i++) {
                                var map = { OID: subData[i].YINYONGZCBSID };
                                OLDIDList.push(map);
                            }
                            http.$post("../asset-service/card/queryCard", OLDIDList).then(function (resqs) {
                                materD = resqs.data;
                                var recids = [];
                                for (var k = 0; k < materD.length; k++) {
                                    recids.push(materD[k].RECID);
                                }
                                http.$get("../asset-service/card/print", { recid: recids });
                                var row = tableData[0];
                                // var MyData = "我是变量";
                                var heightT = row.height * 10;
                                var wightT = row.wight * 10;
                            })
                        } else {
                            var row = tableData[0];
                            // var MyData = "我是变量";
                            var heightT = row.height * 10;
                            var wightT = row.wight * 10;
                        }
                    } else {
                        that.$notify({
                            title: "警告",
                            message: "请配置卡片条码模板！",
                            type: "warning",
                            duration: 2000
                        });
                    }
                }
            });

        },

    }
}
</script>

<style scoped>
.progress-bar {
    position: relative;
    width: 90%;
    height: 15px;
    margin: 10px 0;
}
.bg {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: #ccc;
    border-radius: 5px;
}
.bar {
    position: absolute;
    top: 0;
    left: 0;
    height: 100%;
    border-radius: 5px;
    background-color: #409eff;
    transition: width 3.5s;
}
.label {
    position: relative;
    margin-left: 5px;
    color: #333;
    font-size: 14px;
}
</style>
