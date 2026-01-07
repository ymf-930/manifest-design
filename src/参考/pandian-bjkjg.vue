<template>
  <div class="content-wrapper">
    <div style="position: relative;">
      <el-tabs class=" zstars-tabs-pandianList" v-model="activeName">
        <el-collapse accordion class="zstars-collapse" value="1" v-model="SFqin" @change="handleChange">
          <el-collapse-item name="1">
            <template slot="title">
              <i class="fa fa-search" style="padding-right: 5px;"></i>筛选
            </template>
            <el-form ref="ziChanBianDong_main" size="mini" :model="ziChanBianDong_main" label-width="120px"
              class="zstars-search">
              <el-row>
                <el-col :span="12">
                  <el-form-item label="资产编号:">
                    <el-input type="textarea" :autosize="{ minRows: 1, maxRows: 2}" v-model="ziChanBianDong_main.ziChanBH" size="mini" auto-Complete="off" placeholder="资产编号">
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="财政编号:">
                    <el-input v-model="ziChanBianDong_main.caiZhengBH" size="mini" auto-Complete="off"
                      placeholder="财政编号">
                    </el-input>
                  </el-form-item>
                </el-col>
                <!-- <el-col :span="12" v-if="ispersonal2 !== '1' ">
                    <el-form-item label="保管人"> -->
                <!-- 浏览框 -->
                <!-- 使用人多选后期处理 -->
                <!-- <zstars-pop v-if="xs" v-bind:returnValues.sync="ziChanBianDong_main.GUANLIRID"
                        v-bind:table="personTableName" v-bind:mulit="true"
                        v-bind:popValues.sync="ziChanBianDong_main.GUANLIRID" v-bind:dailogTitleType="'请选择保管人'"
                        v-model="ziChanBianDong_main.GUANLIRID" autocomplete="off">
                      </zstars-pop> -->
                <!-- 使用人多选后期处理 -->
                <!-- </el-form-item>
                  </el-col> -->
                <el-col :span="12" v-if="ispersonal2 !== '1'">
                  <el-form-item label="使用人">
                    <!-- 浏览框 -->
                    <!-- 使用人多选后期处理 -->
                    <zstars-pop v-if="xs" v-bind:returnValues.sync="ziChanBianDong_main.SHIYONGRID"
                      v-bind:table="personTableName" v-bind:mulit="true"
                      v-bind:popValues.sync="ziChanBianDong_main.SHIYONGRID" v-bind:dailogTitleType="'请选择使用人'"
                      v-model="ziChanBianDong_main.SHIYONGRID" autocomplete="off">
                    </zstars-pop>
                    <!-- 使用人多选后期处理 -->
                  </el-form-item>
                </el-col>
                <el-col :span="12" v-if="ispersonal2 !== '1'">
                  <el-form-item label="使用部门" v-if="tabledatas.length && tabledatas[0].hasOwnProperty('GUANLIRID')">
                    <!-- 浏览框 -->
                    <!-- 使用部门多选后期处理  v-bind:selectDX.sync="selectDX" -->
                    <zstars-pop v-if="xs" v-bind:returnValues.sync="ziChanBianDong_main.SHIYONG_GLBMID"
                      v-bind:table.sync="DeptTableName" v-bind:mulit="true" :mjjd="false"
                      v-bind:popValues.sync="ziChanBianDong_main.SHIYONG_GLBMID" v-bind:dailogTitleType="'请选择使用部门'"
                      v-model="ziChanBianDong_main.SHIYONG_GLBMID" autocomplete="off">
                    </zstars-pop>
                    <!-- 使用部门多选后期处理 -->
                  </el-form-item>

                  <el-form-item label="使用部门" v-else>
                    <!-- 浏览框 -->
                    <!-- 使用部门多选后期处理  v-bind:selectDX.sync="selectDX" -->
                    <zstars-pop v-if="xs" v-bind:returnValues.sync="ziChanBianDong_main.SHIYONG_GLBMID"
                      v-bind:table.sync="DeptTableName" v-bind:mulit="true" :mjjd="false"
                      v-bind:popValues.sync="ziChanBianDong_main.SHIYONG_GLBMID" v-bind:dailogTitleType="'请选择使用部门'"
                      v-model="ziChanBianDong_main.SHIYONG_GLBMID" autocomplete="off">
                    </zstars-pop>
                    <!-- 使用部门多选后期处理 -->
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="价值:">
                    <el-input v-model="ziChanBianDong_main.price_t" size="mini" style="width: 49%;" type="number"
                      :min="0" auto-Complete="off" placeholder="价值"></el-input>
                    <el-input v-model="ziChanBianDong_main.price_e" size="mini" style="width: 49%;" type="number"
                      :min="0" auto-Complete="off" placeholder="价值"></el-input>
                  </el-form-item>
                </el-col>

                <el-col :span="12">
                  <el-form-item label="存放地址:">
                    <zstars-pop v-if="xs" v-bind:returnValues.sync="ziChanBianDong_main.CUNFANGDDID"
                      v-bind:table.sync="depositaryName" v-bind:mulit="true" :mjjd="false"
                      v-bind:popValues.sync="ziChanBianDong_main.CUNFANGDDID" v-bind:dailogTitleType="'请选择存放地点'"
                      v-model="ziChanBianDong_main.CUNFANGDDID" autocomplete="off">
                    </zstars-pop>
                    <!-- <el-input v-model="ziChanBianDong_main.CUNFANGDDID" size="mini" auto-Complete="off"
                      placeholder="存放地址"></el-input> -->
                  </el-form-item>
                </el-col>

                <!-- <el-col :span="12">
                  <el-form-item label="盘点状态:">
                    <el-select
                      v-model="ziChanBianDong_main.PANDIANJGID"
                      style="width: 100%"
                      placeholder="请选择"
                      clearable 
                    >
                      <el-option
                        v-for="pandian in panDianState"
                        :key="pandian.value"
                        :label="pandian.label"
                        :value="pandian.value"
                      ></el-option>
                    </el-select>
                  </el-form-item>
                </el-col> -->
                <el-col :span="12">
                  <el-form-item label="资产名称:">
                    <el-input v-model="ziChanBianDong_main.ziChanMC" size="mini" style="width: 100%" auto-Complete="off"
                      placeholder="资产名称"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="取得日期">
                    <el-date-picker @change="riqiChange" unlink-panels value-format="yyyy-MM-dd"
                      v-model="ziChanBianDong_main.QUDERQ" type="daterange" style="width: 100%" range-separator="至"
                      start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
                  </el-form-item>
                </el-col>
              </el-row>

              <div class="filter-btn" style="width: 100%;text-align: center;">
                <el-button type="primary" icon="el-icon-search" @click="queryselect" size="mini">查询</el-button>
                <el-button icon="el-icon-refresh" @click="chongzhi" size="mini">重置</el-button>
              </div>
            </el-form>
          </el-collapse-item>
        </el-collapse>
        <el-tab-pane :label="label" name="formData">
          <div class="zstars-content">
            <div class="zstars-info">
              <div class="zstars-table-config">
                <el-form v-if="shituQieHuan" id="pandian-form" class="main-area-list pandiantablestyle">
                  <el-tabs id="zstars-tabs-nesting" v-model="activeNames">
                    <el-tab-pane name="-1">
                      <div class="zstars-wrapper-btns-s">
                        <!-- <el-row>
                            <el-col> -->
                        <el-button type="primary" icon="el-icon-zoom-in" :disabled="panDianStateZT == 1"
                          v-if="pandianSTATE2 !== '2' && pandianSTATE2 !== '3' && panidnazt !== 2 && panidnazt !== 3"
                          size="mini" @click="BFpandian('1')">
                          部分盘存
                        </el-button>
                        <el-button type="warning" icon="el-icon-zoom-out"
                          v-if="pandianSTATE2 !== '2' && pandianSTATE2 !== '3' && panidnazt !== 2 && panidnazt !== 3"
                          :disabled="panDianStateZT == 1" size="mini" @click="BFpandian('0')">部分盘亏
                        </el-button>
                        <el-button @click="submitWeiPanDian" type="success" icon="el-icon-upload"
                          v-if="pandianSTATE2 !== '2' && pandianSTATE2 !== '3' && panidnazt !== 2 && panidnazt !== 3"
                          :disabled="panDianStateZT == 1" size="mini">全部盘存
                        </el-button>
                        <!-- v-if="this.$route.query.ispersonal !== '1' && isDanWei == true && pandianSTATE2 !== '2' && pandianSTATE2 !== '3'" -->
                        <!-- <el-button
                                v-if="this.$route.query.ispersonal !== '1' && pandianSTATE2 == '1' && isDanWei && panidnazt !== 2 && panidnazt !== 3 && !PER"
                                type="success" plain :disabled="panDianStateZT == 1" icon="el-icon-check"
                                @click="submitWC" size="mini">完成盘点
                              </el-button> -->
                        <!-- <el-button
                                v-if="pandianSTATE2 == '2' && (panidnazt == 2 || panidnazt == 3) || pandianSTATE2 == '3' && (panidnazt == 2 || panidnazt == 3)"
                                size="mini" @click="biaodansc('1')">生成变动单
                              </el-button> -->
                        <el-button type="primary" icon="el-icon-bottom" @click="DC('1')" size="mini">导出
                        </el-button>

                        <!-- <el-button @click="PLbeizhu('1')" v-if="pandianSTATE !== '2'" :disabled="panDianStateZT == 1"
                                size="mini">批量备注 
                              </el-button> -->
                        <!-- </el-col>
                          </el-row> -->
                      </div>
                      <span slot="label" @click="modeCardlShow('1')">
                        未盘点
                        <el-badge :value="cardCount" size="mini" class="item"></el-badge>
                      </span>
                      <el-table class="zstars-table" ref="ziChanBianDong_dt_table1" :reserve-selection="true"
                        :row-key="getrowkeys" :data="subTableData" :row-class-name="tableRowClassName"
                        :row-style="tablerowstyle" :cell-style="tablecellstyle" highlight-current-row
                        @select="selectChecked" @select-all="selectCheckedall" @selection-change="handleSelectionChange"
                        :summary-method="getSummaries" show-summary
                        @current-change="ziChanBianDong_dt_handleCurrentChange" size="mini" stripe fit border
                        style="width:100%" v-loading="loading" :height="height" :header-cell-style="tableHeaderColor">
                        <el-table-column type="selection" min-width="10" align="center"
                          :reserve-selection="true"></el-table-column>
                        <el-table-column type="index" min-width="20" align="center"></el-table-column>
                        <!-- <template v-for="(col,index) in columns">
                          <el-table-column
                            sortable
                            :show-overflow-tooltip="true"
                            :label="col.DISPLAY_TITLE"
                            :key="`columns_${index}`"
                            :prop="col.FIELD_TITLE"
                            width="200">
                              <template slot-scope="scope">
                                  <el-input v-if="col.EXPRESSION_NAME == 'EXPRESSION_NAME'"
                                    v-model="scope.row.CUNFANGDD2IDNEW" clearable
                                    @change="CUNFANGDDIDchange($event,scope.row,'1')" :disabled="isdisabledjz">
                                  </el-input>
                                  <div v-else>
                                    {{scope.row[col.FIELD_TITLE]}}
                                  </div>
                              </template>
                            </el-table-column>
                        </template> -->
                        <el-table-column property="ZICHANBH" label="资产编号" min-width="60"></el-table-column>
                        <el-table-column property="CAIZHENGBH" label="财政编号" min-width="60"></el-table-column>
                        <el-table-column property="ZICHANMC" label="资产名称" min-width="40" show-overflow-tooltip>
                        </el-table-column>
                        <el-table-column :property="JYyonghu == 'jiaoyu' ? 'ZICHANJIAOYUFLID' : 'ZICHANFLID'"
                          label="资产分类" min-width="40" show-overflow-tooltip :formatter="zcflFormatter">
                        </el-table-column>
                        <el-table-column property="GUIGEXH" show-overflow-tooltip label="规格型号" min-width="40">
                        </el-table-column>
                        <el-table-column property="PRICE" label="价值" min-width="30" :formatter="moneyFormatter">
                        </el-table-column>
                        <!-- <el-table-column prop="GUANLIRID"  label="保管人"
                            :formatter="syrFormatter" min-width="50">
                          </el-table-column> -->
                        <el-table-column prop="SHIYONGRID" label="使用人" :formatter="syrFormatter" min-width="50">
                        </el-table-column>
                        <el-table-column prop="SHIYONG_GLBMID" label="使用部门" show-overflow-tooltip
                          :formatter="sybmFormatter" min-width="50">
                        </el-table-column>
                        <el-table-column property="CUNFANGDDID" label="存放地点" min-width="50" :formatter="cfddFormatter"
                          v-if="flag">
                          <!-- <template slot-scope="scope">
                              <el-input v-if="!xjpanduan(scope.row,'CUNFANGDDID','CUNFANGDDIDNEW') && !isdisabledjz" placeholder="请输入存放地点"
                                v-model="scope.row.CUNFANGDD2IDNEW" clearable
                                @change="CUNFANGDDIDchange($event,scope.row,'1')" :disabled="isdisabledjz">
                              </el-input>
                              <el-input v-else-if="xjpanduan(scope.row,'CUNFANGDDID','CUNFANGDDIDNEW') && !isdisabledjz" placeholder="请输入存放地点" 
                                v-model="scope.row.CUNFANGDD2IDNEW" clearable
                                @change="CUNFANGDDIDchange($event,scope.row,'1')" :disabled="isdisabledjz">
                              </el-input>
                              <div >
                                   {{cfddFormatter(scope.row,"",scope.row.CUNFANGDD2IDNEW || scope.row.CUNFANGDDID)}}
                              </div>
                            </template> -->
                        </el-table-column>
                        <el-table-column property="CUNFANGDDID" label="存放地点" min-width="50" :formatter="cfddFormatter"
                          v-if="!flag">
                          <!-- <template slot-scope="scope">
                              <el-input v-if="!xjpanduan(scope.row,'CUNFANGDDID','CUNFANGDDIDNEW') && !isdisabledjz" placeholder="请输入存放地点"
                                v-model="scope.row.CUNFANGDDID" clearable
                                @change="CUNFANGDDIDchange($event,scope.row,'1')" :disabled="isdisabledjz">
                              </el-input>
                              <el-input v-else-if="xjpanduan(scope.row,'CUNFANGDDID','CUNFANGDDIDNEW') && !isdisabledjz" placeholder="请输入存放地点" 
                                v-model="scope.row.CUNFANGDDIDNEW" clearable
                                @change="CUNFANGDDIDchange($event,scope.row,'1')" :disabled="isdisabledjz">
                              </el-input>
                              <div v-else-if="isdisabledjz">
                                  {{scope.row.CUNFANGDDIDNEW || scope.row.CUNFANGDDID}}
                              </div>
                            </template> -->
                        </el-table-column>
                        <el-table-column property="SHULIANG" label="数量" min-width="30" width="60" :formatter="sum">
                        </el-table-column>
                        <el-table-column property="PINPAI" label="品牌" min-width="30" width="100">
                        </el-table-column>
                        <el-table-column property="QUDERQ" label="取得日期" :formatter="tempFamtter" min-width="40">
                        </el-table-column>
                        <!-- <el-table-column property="STATE" label="财政资产编号" min-width="20"></el-table-column> -->
                        <el-table-column label="操作" min-width="30" width="175">
                          <template slot-scope="scope">
                            <el-button
                              v-if="pandianSTATE2 !== '2' && pandianSTATE2 !== '3' && panidnazt !== 2 && panidnazt !== 3"
                              class="zstars-column-btn" type="success" style="color: white;"
                              @click="start(scope.$index, scope.row, '1')" size="mini">盘存</el-button>
                            <el-button
                              v-if="pandianSTATE2 !== '2' && pandianSTATE2 !== '3' && panidnazt !== 2 && panidnazt !== 3"
                              class="zstars-column-btn disbtn" style="color: white;" type="danger"
                              @click="start(scope.$index, scope.row, '0')" size="mini">
                              盘亏</el-button>
                          </template>
                        </el-table-column>
                        <el-table-column property="BEIZHU" label="盘点备注" width="120">
                          <template slot-scope="scope">
                            <el-input size="mini" @blur="handleedit(scope.$index, scope.row, '1')"
                              :disabled="isdisabledjz || isdisabledpkbeizhu" v-model="scope.row.BEIZHU"
                              placeholder="资产编号或其他重要信息" style="width: 100%">
                            </el-input>
                          </template>
                        </el-table-column>
                      </el-table>
                      <el-pagination class="zstars-pagination pandianStyle"
                        :class="pandianfy ? 'panidanfenyestyle' : ''" background @size-change="handleSizeChangewpd"
                        @current-change="currentChangeSub" :current-page="currentPagewpd"
                        :page-sizes="[10, 20, 50, 100, 200]" :page-size="pageSizewpd"
                        layout="total, sizes, prev, pager, next" :total="cardCount">
                      </el-pagination>
                    </el-tab-pane>
                    <el-tab-pane name="1">
                      <div class="zstars-wrapper-btns-s">
                        <el-button type="primary" icon="el-icon-printer" @click="labelPrint()"
                          size="mini">批量标签打印</el-button>
                        <el-button type="primary" icon="el-icon-bottom" @click="DC('2')" size="mini">导出</el-button>
                        <el-button @click="deletePD()" type="danger" icon="el-icon-refresh"
                          v-if="pandianSTATE2 !== '2' && pandianSTATE2 !== '3' && panidnazt !== 2 && panidnazt !== 3"
                          size="mini">
                          批量撤销</el-button>
                        <el-button @click="settingVisable = true" type="info" icon="el-icon-setting" size="mini">排序</el-button>
                      </div>
                      <span slot="label" @click="modeCardlShow('2')">
                        已盘点
                        <el-badge :value="tableTotal" size="mini" class="item"></el-badge>
                      </span>
                      <rfidcardprint v-if="pandianSTATE2 !== '2'" ref="rfidcardprint" :cardselectData="selectYPDdel">
                      </rfidcardprint>
                      <el-table class="zstars-table" ref="ziChanBianDong_dt_table2" :data="tabledatas"
                        highlight-current-row @select="selectYPD" @select-all="allselectYPD" :reserve-selection="true"
                        :row-key="getrowkeys" @selection-change="handleSelectionChange" :summary-method="getSummaries"
                        show-summary @current-change="ziChanBianDong_dt_handleCurrentChange" size="mini" stripe
                        border v-loading="loading" :height="height" :header-cell-style="tableHeaderColor">
                        <el-table-column type="selection" min-width="20" align="center"
                          :reserve-selection="true"></el-table-column>
                        <el-table-column type="index" min-width="20" align="center"></el-table-column>
                        <el-table-column property="ZICHANBH" label="资产编号" min-width="120"></el-table-column>
                        <el-table-column property="CAIZHENGBH" label="财政编号" min-width="60"></el-table-column>
                        <el-table-column property="ZICHANMC" label="资产名称" show-overflow-tooltip min-width="60">
                        </el-table-column>
                        <el-table-column :property="JYyonghu == 'jiaoyu' ? 'ZICHANJIAOYUFLID' : 'ZICHANFLID'"
                          label="资产分类" show-overflow-tooltip :formatter="zcflFormatter" min-width="50">
                        </el-table-column>

                        <el-table-column property="PRICE" label="价值" :formatter="moneyFormatter" min-width="50"
                          show-overflow-tooltip></el-table-column>
                        <el-table-column property="PINPAI" label="品牌" min-width="30" width="60">
                          <template slot-scope="scope">
                            <el-input v-model="scope.row.PINPAI" placeholder=""
                              @blur="handleedit(scope.$index, scope.row, '1')">
                            </el-input>
                          </template>
                        </el-table-column>
                        <el-table-column property="GUIGEXH" show-overflow-tooltip label="规格型号" min-width="60">
                          <template slot-scope="scope">
                            <el-input v-model="scope.row.GUIGEXH" placeholder=""
                              @blur="handleedit(scope.$index, scope.row, '1')">
                            </el-input>
                          </template>
                        </el-table-column>
                        <!-- <el-table-column label="保管人" :formatter="syrFormatter" min-width="50">
                            <template slot-scope="scope">
                              <zstars-pop :mjjd="false" v-if="!xjpanduan(scope.row,'GUANLIRID','GUANLIBMID_NAME')"
                                @clearpdclick="okPdqueding($event,scope.row,'1')"
                                @update:popValues="usering($event,scope.row,'1')" v-bind:returnValues="[scope.row.GUANLIRID]"
                                table="basedata_personnel" v-bind:mulit="true"
                                v-bind:popValues.sync="scope.row.GUANLIRID" v-bind:dailogTitleType="'请选择保管人'"
                                v-model="scope.row.GUANLIRID" autocomplete="off" :disabled="isdisabledjz || ispersonal2 == '1'"></zstars-pop>
                            </template>
                          </el-table-column> -->
                        <el-table-column property="SHIYONGRID" label="使用人" :formatter="syrFormatter" min-width="100">
                          <template slot-scope="scope">
                            <zstars-pop v-if="!xjpanduan(scope.row, 'SHIYONGRID', 'SHIYONGRIDNEW')"
                              @clearpdclick="okPdqueding($event, scope.row, '1')"
                              @update:popValues="usering($event, scope.row, '1')"
                              v-bind:returnValues="[scope.row.SHIYONGRID]" table="basedata_personnel"
                              v-bind:mulit="true" v-bind:popValues.sync="scope.row.SHIYONGRID"
                              v-bind:dailogTitleType="'请选择使用人'" v-model="scope.row.SHIYONGRID" autocomplete="off"
                              :disabled="isdisabledjz || ispersonal2 == '1'"></zstars-pop>
                            <!-- <zstars-pop :mjjd="false" v-else-if="xjpanduan(scope.row,'SHIYONGRID','SHIYONGRIDNEW') && !isdisabledjz" @clearpdclick="okPdqueding($event,scope.row,'1')"
                                @update:popValues="usering($event,scope.row,'1')"
                                v-bind:returnValues="[scope.row.SHIYONGRIDNEW]" table="basedata_personnel"
                                v-bind:mulit="false" v-bind:popValues.sync="scope.row.SHIYONGRIDNEW"
                                v-bind:dailogTitleType="'请选择使用人'" v-model="scope.row.SHIYONGRIDNEW" autocomplete="off" :disabled="isdisabledjz">
                              </zstars-pop>
                              <div v-else-if="isdisabledjz">
                                  {{syrFormatter(scope.row,"",scope.row.SHIYONGRIDNEW || scope.row.SHIYONGRID)}}
                              </div> -->
                          </template>
                        </el-table-column>
                        <el-table-column property="SHIYONG_GLBMID" label="使用部门" show-overflow-tooltip :formatter="sybmFormatter" min-width="140">
                          <template slot-scope="scope">
                            <zstars-pop :mjjd="false"
                              v-if="!xjpanduan(scope.row, 'SHIYONG_GLBMID', 'SHIYONG_GLBMIDNEW')"
                              @clearpdclick="okPdqueding($event, scope.row, '1')"
                              @update:popValues="departmenting($event, scope.row, '1')"
                              v-bind:returnValues="[scope.row.SHIYONG_GLBMID]" table="basedata_department"
                              v-bind:mulit="true" v-bind:popValues.sync="scope.row.SHIYONG_GLBMID"
                              v-bind:dailogTitleType="'请选择使用部门'" v-model="scope.row.SHIYONG_GLBMID" autocomplete="off"
                              :disabled="isdisabledjz || ispersonal2 == '1' || !physicalcount">
                            </zstars-pop>
                            <zstars-pop :mjjd="false"
                              v-else-if="xjpanduan(scope.row, 'SHIYONG_GLBMID', 'SHIYONG_GLBMIDNEW') && !isdisabledjz"
                              @clearpdclick="okPdqueding($event, scope.row, '1')"
                              @update:popValues="departmenting($event, scope.row, '1')"
                              v-bind:returnValues="[scope.row.SHIYONG_GLBMIDNEW]" table="basedata_department"
                              v-bind:mulit="true" v-bind:popValues.sync="scope.row.SHIYONG_GLBMIDNEW"
                              v-bind:dailogTitleType="'请选择使用部门'" v-model="scope.row.SHIYONG_GLBMIDNEW"
                              autocomplete="off"
                              :disabled="isdisabledjz || ispersonal2 == '1' || !physicalcount"></zstars-pop>
                            <div v-else-if="isdisabledjz">
                              {{ sybmFormatter(scope.row, "", scope.row.SHIYONG_GLBMIDNEW || scope.row.SHIYONG_GLBMID)
                              }}
                            </div>
                          </template>
                        </el-table-column>
                        <el-table-column property="CUNFANGDDID" label="存放地点" min-width="150" :formatter="cfddFormatter"
                          v-if="flag">
                          <template slot-scope="scope">
                            <zstars-pop :mjjd="false"
                              v-if="!xjpanduan(scope.row, 'CUNFANGDDID', 'CUNFANGDDIDNEW') && !isdisabledjz"
                              @clearpdclick="okPdqueding($event, scope.row, '1')"
                              @update:popValues="CUNFANGDDIDchange($event, scope.row, '1')"
                              v-bind:returnValues="[scope.row.CUNFANGDDID]" table="basedata_depositary"
                              v-bind:mulit="true" v-bind:popValues.sync="scope.row.CUNFANGDDID"
                              v-bind:dailogTitleType="'请选择存放地点'" v-model="scope.row.CUNFANGDDID" autocomplete="off"
                              :disabled="isdisabledjz">
                            </zstars-pop>
                            <zstars-pop :mjjd="false"
                              v-else-if="xjpanduan(scope.row, 'CUNFANGDDID', 'CUNFANGDDIDNEW') && !isdisabledjz"
                              @clearpdclick="okPdqueding($event, scope.row, '1')"
                              @update:popValues="CUNFANGDDIDchange($event, scope.row, '1')"
                              v-bind:returnValues="[scope.row.CUNFANGDDIDNEW]" table="basedata_depositary"
                              v-bind:mulit="true" v-bind:popValues.sync="scope.row.CUNFANGDDIDNEW"
                              v-bind:dailogTitleType="'请选择存放地点'" v-model="scope.row.CUNFANGDDIDNEW" autocomplete="off"
                              :disabled="isdisabledjz"></zstars-pop>
                            <div v-else-if="isdisabledjz">
                              {{ cfddFormatter(scope.row, "", scope.row.CUNFANGDDID) }}
                            </div>
                          </template>
                        </el-table-column>
                        <!-- <el-table-column  label="存放地点" min-width="50"
                            :formatter="cfddFormatter" v-if="!flag">
                            <template slot-scope="scope">
                              <el-input v-if="!xjpanduan(scope.row,'CUNFANGDDID','CUNFANGDDIDNEW') && !isdisabledjz" placeholder="请输入存放地点"
                                v-model="scope.row.CUNFANGDDID" clearable
                                @change="CUNFANGDDIDchange($event,scope.row,'1')" :disabled="isdisabledjz">
                              </el-input>
                              <el-input v-else-if="xjpanduan(scope.row,'CUNFANGDDID','CUNFANGDDIDNEW') && !isdisabledjz" placeholder="请输入存放地点" v-model="scope.row.CUNFANGDDIDNEW" clearable
                                @change="CUNFANGDDIDchange($event,scope.row,'1')" :disabled="isdisabledjz">
                              </el-input>
                              <div v-else-if="isdisabledjz">
                                  {{scope.row.CUNFANGDDIDNEW || scope.row.CUNFANGDDID}}
                              </div>
                            </template>
                          </el-table-column> -->
                        <el-table-column property="SHULIANG" label="数量" min-width="50" :formatter="sum">
                        </el-table-column>
                        <el-table-column property="QUDERQ" label="取得日期" :formatter="tempFamtter" min-width="50">
                        </el-table-column>
                        <el-table-column label="操作" width="100">
                          <template slot-scope="scope">
                            <el-button style="color:#fff;width: 100%;" class="zstars-column-btn disbtn"
                              :disabled="panDianStateZT == 1"
                              v-if="pandianSTATE2 !== '2' && pandianSTATE2 !== '3' && panidnazt !== 2 && panidnazt !== 3"
                              size="mini" type="danger" @click="deletePandData(scope.$index, scope.row, '1')">撤销
                            </el-button>
                          </template>
                        </el-table-column>
                        <el-table-column prop="ZICHANZK" show-overflow-tooltip label="资产状况" min-width="80">
                          <template slot-scope="scope">
                            <el-select v-model="scope.row.ZICHANZK" placeholder="请选择" clearable
                              @change="okPdqueding($event, scope.row, '1')">
                              <el-option v-for="item in zkOptions" :key="item.value" :label="item.label"
                                :value="item.value">
                              </el-option>
                            </el-select>
                          </template>
                        </el-table-column>
                        <el-table-column prop="QINGCHAJG" show-overflow-tooltip label="清查结果" min-width="80">
                          <template slot-scope="scope">
                            <el-select v-model="scope.row.QINGCHAJG" placeholder="请选择" clearable @change="okPdqueding($event, scope.row, '1')">
                              <el-option v-for="item in qcjgOptions" :key="item.value" :label="item.label"
                                :value="item.value">
                              </el-option>
                            </el-select>
                          </template>
                        </el-table-column>
                        <el-table-column prop="SJJCXZC" show-overflow-tooltip label="是否为集成性资产" min-width="90">
                          <template slot-scope="scope">
                            <el-select v-model="scope.row.SJJCXZC" placeholder="请选择" clearable @change="okPdqueding($event, scope.row, '1')">
                              <el-option v-for="item in isjcOptions" :key="item.value" :label="item.label"
                                :value="item.value">
                              </el-option>
                            </el-select>
                          </template>
                        </el-table-column>
                        <el-table-column property="BEIZHU" label="盘点备注" width="120">
                          <template slot-scope="scope">
                            <el-input size="mini" :disabled="isdisabledjz || isdisabledpkbeizhu"
                              v-model="scope.row.BEIZHU" placeholder="其他重要信息"
                              @blur="handleedit(scope.$index, scope.row, '2')" style="width: 100%">
                            </el-input>
                          </template>
                        </el-table-column>
                      </el-table>
                      <el-pagination class="zstars-pagination pandianStyle"
                        :class="pandianfy ? 'panidanfenyestyle' : ''" background @size-change="handleSizeChange"
                        @current-change="handleCurrentChangePage" :current-page="currentPage"
                        :page-sizes="[10, 20, 50, 100, 200]" :page-size="pageSize"
                        layout="total, sizes, prev, pager, next" :total="tableTotal"></el-pagination>
                    </el-tab-pane>
                    <el-tab-pane name="0">
                      <div class="zstars-wrapper-btns-s">
                        <!-- <el-button
                            v-if="pandianSTATE2 == '2' && (panidnazt == 2 || panidnazt == 3) || pandianSTATE2 == '3' && (panidnazt == 2 || panidnazt == 3)"
                            size="mini" @click="biaodansc('1')">生成变动单
                          </el-button> -->
                        <el-button type="primary" icon="el-icon-bottom" @click="DC('3')" size="mini">导出</el-button>
                        <el-button @click="deletePDPK()" type="danger" icon="el-icon-refresh"
                          v-if="pandianSTATE2 !== '2' && pandianSTATE2 !== '3' && panidnazt !== 2 && panidnazt !== 3"
                          size="mini">批量撤销</el-button>
                        <!-- <el-button @click="PLbeizhu('3')" size="mini">批量备注</el-button> -->
                      </div>
                      <span slot="label" @click="modeCardlShow('3')">
                        盘亏
                        <el-badge :value="tableTotalpk" size="mini" class="item"></el-badge>
                      </span>
                      <el-table class="zstars-table" ref="ziChanBianDong_dt_table3" v-loading="loading"
                        :reserve-selection="true" :row-key="getrowkeys" :data="tabledataspk" @select="selectYPDPK"
                        @select-all="allselectYPDPK" highlight-current-row @selection-change="handleSelectionChange"
                        :summary-method="getSummaries" show-summary
                        @current-change="ziChanBianDong_dt_handleCurrentChange" size="mini" stripe border fit
                        :height="height" :header-cell-style="tableHeaderColor">
                        <el-table-column type="selection" min-width="20" align="center"
                          :reserve-selection="true"></el-table-column>
                        <el-table-column type="index" min-width="20" align="center"></el-table-column>
                        <el-table-column property="ZICHANBH" label="资产编号" min-width="60"></el-table-column>
                        <el-table-column property="CAIZHENGBH" label="财政编号" min-width="60"></el-table-column>
                        <el-table-column property="ZICHANMC" label="资产名称" show-overflow-tooltip min-width="60">
                        </el-table-column>
                        <el-table-column :property="JYyonghu == 'jiaoyu' ? 'ZICHANJIAOYUFLID' : 'ZICHANFLID'"
                          label="资产分类" :formatter="zcflFormatter" min-width="50" show-overflow-tooltip>
                        </el-table-column>
                        <el-table-column property="GUIGEXH" show-overflow-tooltip label="规格型号" min-width="50">
                        </el-table-column>
                        <el-table-column property="PRICE" label="价值" :formatter="moneyFormatter" min-width="30"
                          show-overflow-tooltip></el-table-column>
                          <el-table-column prop="SHIYONGRID" label="使用人" :formatter="syrFormatter" min-width="50">
                          </el-table-column>
                          <el-table-column prop="SHIYONG_GLBMID" label="使用部门" show-overflow-tooltip
                            :formatter="sybmFormatter" min-width="50">
                          </el-table-column>
                          <el-table-column property="CUNFANGDDID" label="存放地点" min-width="50"
                            :formatter="cfddFormatter">
                          </el-table-column>
                        <!-- <el-table-column label="保管人" :formatter="syrFormatter" min-width="50" >
                            <template slot-scope="scope">
                              <zstars-pop :mjjd="false" v-if="!xjpanduan(scope.row,'GUANLIRID','GUANLIBMID_NAME')"
                                @clearpdclick="okPdqueding($event,scope.row,'1')"
                                @update:popValues="usering($event,scope.row,'1')" v-bind:returnValues="[scope.row.GUANLIRID]"
                                table="basedata_personnel" v-bind:mulit="true"
                                v-bind:popValues.sync="scope.row.GUANLIRID" v-bind:dailogTitleType="'请选择保管人'"
                                v-model="scope.row.GUANLIRID" autocomplete="off" :disabled="isdisabledjz || ispersonal2 == '1'"></zstars-pop>
                            </template>
                          </el-table-column> -->
                        <!-- <el-table-column label="使用人" :formatter="syrFormatter" min-width="60">
                          <template slot-scope="scope">
                            <zstars-pop v-if="!xjpanduan(scope.row, 'SHIYONGRID', 'SHIYONGRIDNEW')"
                              @clearpdclick="okPdqueding($event, scope.row, '1')"
                              @update:popValues="usering($event, scope.row, '1')"
                              v-bind:returnValues="[scope.row.SHIYONGRID]" table="basedata_personnel"
                              v-bind:mulit="true" v-bind:popValues.sync="scope.row.SHIYONGRID"
                              v-bind:dailogTitleType="'请选择使用人'" v-model="scope.row.SHIYONGRID" autocomplete="off"
                              :disabled="true"></zstars-pop>
                          </template>
                        </el-table-column>
                        <el-table-column label="使用部门" show-overflow-tooltip :formatter="sybmFormatter" min-width="100">
                          <template slot-scope="scope">
                            <zstars-pop :mjjd="false"
                              v-if="!xjpanduan(scope.row, 'SHIYONG_GLBMID', 'SHIYONG_GLBMIDNEW')"
                              @clearpdclick="okPdqueding($event, scope.row, '1')"
                              @update:popValues="departmenting($event, scope.row, '1')"
                              v-bind:returnValues="[scope.row.SHIYONG_GLBMID]" table="basedata_department"
                              v-bind:mulit="true" v-bind:popValues.sync="scope.row.SHIYONG_GLBMID"
                              v-bind:dailogTitleType="'请选择使用部门'" v-model="scope.row.SHIYONG_GLBMID" autocomplete="off"
                              :disabled="true">
                            </zstars-pop>
                            <zstars-pop :mjjd="false"
                              v-else-if="xjpanduan(scope.row, 'SHIYONG_GLBMID', 'SHIYONG_GLBMIDNEW') && !isdisabledjz"
                              @clearpdclick="okPdqueding($event, scope.row, '1')"
                              @update:popValues="departmenting($event, scope.row, '1')"
                              v-bind:returnValues="[scope.row.SHIYONG_GLBMIDNEW]" table="basedata_department"
                              v-bind:mulit="true" v-bind:popValues.sync="scope.row.SHIYONG_GLBMIDNEW"
                              v-bind:dailogTitleType="'请选择使用部门'" v-model="scope.row.SHIYONG_GLBMIDNEW"
                              autocomplete="off" :disabled="true"></zstars-pop>
                            <div v-else-if="isdisabledjz">
                              {{ sybmFormatter(scope.row, "", scope.row.SHIYONG_GLBMIDNEW || scope.row.SHIYONG_GLBMID)
                              }}
                            </div>
                          </template>
                        </el-table-column>
                        <el-table-column property="CUNFANGDDID" label="存放地点" min-width="100" :formatter="cfddFormatter"
                          v-if="flag">
                          <template slot-scope="scope">
                            <zstars-pop :mjjd="false"
                              v-if="!xjpanduan(scope.row, 'CUNFANGDDID', 'CUNFANGDDIDNEW') && !isdisabledjz"
                              @clearpdclick="okPdqueding($event, scope.row, '1')"
                              @update:popValues="CUNFANGDDIDchange($event, scope.row, '1')"
                              v-bind:returnValues="[scope.row.CUNFANGDDID]" table="basedata_depositary"
                              v-bind:mulit="true" v-bind:popValues.sync="scope.row.CUNFANGDDID"
                              v-bind:dailogTitleType="'请选择存放地点'" v-model="scope.row.CUNFANGDDID" autocomplete="off"
                              :disabled="true">
                            </zstars-pop>
                            <zstars-pop :mjjd="false"
                              v-else-if="xjpanduan(scope.row, 'CUNFANGDDID', 'CUNFANGDDIDNEW') && !isdisabledjz"
                              @clearpdclick="okPdqueding($event, scope.row, '1')"
                              @update:popValues="CUNFANGDDIDchange($event, scope.row, '1')"
                              v-bind:returnValues="[scope.row.CUNFANGDDIDNEW]" table="basedata_depositary"
                              v-bind:mulit="true" v-bind:popValues.sync="scope.row.CUNFANGDDIDNEW"
                              v-bind:dailogTitleType="'请选择存放地点'" v-model="scope.row.CUNFANGDDIDNEW" autocomplete="off"
                              :disabled="true"></zstars-pop>
                            <div v-else-if="isdisabledjz">
                              {{ cfddFormatter(scope.row, "", scope.row.CUNFANGDDID) }}
                            </div>
                          </template>
                        </el-table-column> -->
                        <!-- <el-table-column  label="存放地点" min-width="50"
                            :formatter="cfddFormatter" v-if="!flag">
                            <template slot-scope="scope">
                              <el-input v-if="!xjpanduan(scope.row,'CUNFANGDDID','CUNFANGDDIDNEW') && !isdisabledjz" placeholder="请输入存放地点"
                                v-model="scope.row.CUNFANGDDID" clearable
                                @change="CUNFANGDDIDchange($event,scope.row,'1')" :disabled="isdisabledjz">
                              </el-input>
                              <el-input v-else-if="xjpanduan(scope.row,'CUNFANGDDID','CUNFANGDDIDNEW') && !isdisabledjz" placeholder="请输入存放地点" v-model="scope.row.CUNFANGDDIDNEW" clearable
                                @change="CUNFANGDDIDchange($event,scope.row,'1')" :disabled="isdisabledjz">
                              </el-input>
                              <div v-else-if="isdisabledjz">
                                  {{scope.row.CUNFANGDDIDNEW || scope.row.CUNFANGDDID}}
                              </div>
                            </template>
                          </el-table-column> -->
                        <el-table-column property="SHULIANG" label="数量" min-width="40" :formatter="sum">
                        </el-table-column>
                        <el-table-column property="PINPAI" label="品牌" min-width="30" width="100">
                        </el-table-column>
                        <el-table-column property="QUDERQ" label="取得日期" :formatter="tempFamtter" min-width="30">
                        </el-table-column>
                        <el-table-column label="操作" width="100">
                          <template slot-scope="scope">
                            <el-button
                              v-if="pandianSTATE2 !== '2' && pandianSTATE2 !== '3' && panidnazt !== 2 && panidnazt !== 3"
                              style="color:#fff;width: 100%;" class="zstars-column-btn disbtn"
                              :disabled="panDianStateZT == 1" size="mini" type="danger"
                              @click="deletePandData(scope.$index, scope.row, '2')">撤销</el-button>
                          </template>
                        </el-table-column>
                        <el-table-column property="BEIZHU" label="盘点备注" width="160">
                          <template slot-scope="scope">
                            <el-input size="mini" :disabled="isdisabledjz || isdisabledpkbeizhu"
                              v-model="scope.row.BEIZHU" placeholder="资产编号或其他重要信息"
                              @blur="handleedit(scope.$index, scope.row, '3')" style="width: 100%">
                            </el-input>
                          </template>
                        </el-table-column>
                      </el-table>
                      <el-pagination class="zstars-pagination pandianStyle"
                        :class="pandianfy ? 'panidanfenyestyle' : ''" background @size-change="handleSizeChangepk"
                        @current-change="handleCurrentChangePagepk" :current-page="currentPagepk"
                        :page-sizes="[10, 20, 50, 100, 200]" :page-size="pageSizepk"
                        layout="total, sizes, prev, pager, next" :total="tableTotalpk"></el-pagination>
                    </el-tab-pane>
                    <el-tab-pane name="2">
                      <div class="zstars-wrapper-btns-s">
                        <el-button type="primary" icon="el-icon-refresh-left" @click="refreshData()" size="mini"
                          v-if="pandianSTATE2 !== '2' && pandianSTATE2 !== '3' && panidnazt !== 2 && panidnazt !== 3">刷新
                        </el-button>
                        <el-button type="primary" icon="el-icon-circle-plus" @click="addData()" size="mini"
                          v-if="pandianSTATE2 !== '2' && pandianSTATE2 !== '3' && panidnazt !== 2 && panidnazt !== 3">增行
                        </el-button>
                        <el-button type="primary" icon="el-icon-circle-plus" @click="addnwjData()" size="mini"
                          v-if="pandianSTATE2 !== '2' && pandianSTATE2 !== '3' && panidnazt !== 2 && panidnazt !== 3">内网机增行
                        </el-button>
                        <el-button type="danger" icon="el-icon-delete" @click="deldataVisible = true" size="mini"
                          v-if="pandianSTATE2 !== '2' && pandianSTATE2 !== '3' && panidnazt !== 2 && panidnazt !== 3">删除
                        </el-button>
                        <el-button type="primary" icon="el-icon-circle-check" @click="savainventory()" size="mini"
                          v-if="pandianSTATE2 !== '2' && pandianSTATE2 !== '3' && panidnazt !== 2 && panidnazt !== 3">保存
                        </el-button>
                        <el-button type="primary" icon="el-icon-top" @click="inventoryImport()" size="mini"
                          v-if="pandianSTATE2 !== '2' && pandianSTATE2 !== '3' && panidnazt !== 2 && panidnazt !== 3">导入
                        </el-button>
                        <el-button type="primary" icon="el-icon-bottom" @click="DC('4')" size="mini">导出
                        </el-button>
                      </div>
                      <el-dialog title="提示" :visible.sync="deldataVisible" width="30%" height="400px">
                        <div style="margin-top: 30px;">是否确认删除</div>
                        <span slot="footer" class="dialog-footer">
                          <el-button size="mini" @click="deldataVisible = false">取 消</el-button>
                          <el-button size="mini" type="primary" @click="delData()">确 定</el-button>
                        </span>
                      </el-dialog>
                      <span slot="label" @click="modeCardlShow('4')">
                        盘盈
                        <el-badge :value="inventoryProfit.length" size="mini" class="item"></el-badge>
                      </span>
                      <el-table class="zstars-table" ref="multipleTable" :reserve-selection="true" :row-key="getrowkeys"
                        :data="inventoryProfit" :row-class-name="tableRowClassName" :row-style="tablerowstyle"
                        :cell-style="tablecellstyle" highlight-current-row @select="selectChecked"
                        @select-all="selectCheckedall" @selection-change="handleSelectionChange"
                        :summary-method="getSummaries" show-summary
                        @current-change="ziChanBianDong_dt_handleCurrentChange" size="mini" stripe fit border
                        style="width:100%" v-loading="loading" :height="height" :header-cell-style="tableHeaderColor">
                        <el-table-column type="selection" min-width="10" align="center"
                          :reserve-selection="true"></el-table-column>
                        <el-table-column type="index" min-width="20" align="center" label="序号"></el-table-column>
                        <el-table-column property="YUANZCBH" label="原资产编码" show-overflow-tooltip min-width="50">
                          <template slot-scope="scope">
                            <el-input v-model="scope.row.YUANZCBH" :disabled="isdisabledjz || isdisabledpkbeizhu"
                              placeholder="请输入原资产编码">
                            </el-input>
                          </template>
                        </el-table-column>
                        <el-table-column property="ZICHANMC" label="资产名称" show-overflow-tooltip min-width="50">
                          <template slot-scope="scope">
                            <el-input v-model="scope.row.ZICHANMC" :disabled="isdisabledjz || isdisabledpkbeizhu"
                              placeholder="请输入资产名称">
                            </el-input>
                          </template>
                        </el-table-column>
                        <el-table-column property="PINPAI" show-overflow-tooltip label="品牌" min-width="40">
                          <template slot-scope="scope">
                            <el-input v-model="scope.row.PINPAI" :disabled="isdisabledjz || isdisabledpkbeizhu"
                              placeholder="请输入品牌">
                            </el-input>
                          </template>
                        </el-table-column>
                        <el-table-column property="GUIGEXH" show-overflow-tooltip label="规格型号" min-width="40">
                          <template slot-scope="scope">
                            <el-input v-model="scope.row.GUIGEXH" :disabled="isdisabledjz || isdisabledpkbeizhu"
                              placeholder="请输入规格型号">
                            </el-input>
                          </template>
                        </el-table-column>
                        <el-table-column property="SHULIANG" show-overflow-tooltip label="数量" min-width="30">
                          <template slot-scope="scope">
                            <el-input v-model="scope.row.SHULIANG" :disabled="isdisabledjz || isdisabledpkbeizhu"
                              placeholder="请输入数量">
                            </el-input>
                          </template>
                        </el-table-column>
                        <el-table-column property="QUDERQ" label="取得时间" min-width="60">
                          <template slot-scope="scope">
                            <el-date-picker v-model="scope.row.QUDERQ" type="date" placeholder="请选择日期"></el-date-picker>
                          </template>
                        </el-table-column>
                        <!-- <el-table-column property="CUNFANGDDID" label="存放地点" min-width="50">
                            <template slot-scope="scope">
                              <el-input v-model="scope.row.CUNFANGDDID" :disabled="isdisabledjz || isdisabledpkbeizhu"  placeholder="请输入内容存放地点">
                              </el-input>
                            </template>
                          </el-table-column>
                          <el-table-column property="BEIZHU" show-overflow-tooltip label="备注" min-width="50">
                              <template slot-scope="scope">
                              <el-input v-model="scope.row.BEIZHU" :disabled="isdisabledjz || isdisabledpkbeizhu"  placeholder="资产编号或其他重要信息 ">
                              </el-input>
                            </template>
                          </el-table-column> -->


                        <el-table-column property="CUNFANGDDID" label="存放地点" min-width="50" :formatter="cfddFormatter"
                          v-if="flag">
                          <template slot-scope="scope">
                            <zstars-pop :mjjd="false"
                              v-if="!xjpanduan(scope.row, 'CUNFANGDDID', 'CUNFANGDDIDNEW') && !isdisabledjz"
                              @clearpdclick="okPdqueding($event, scope.row, '1')"
                              @okPdxzdy="okPdqueding($event, scope.row, '1')"
                              v-bind:returnValues="[scope.row.CUNFANGDDID]" table="basedata_depositary"
                              v-bind:mulit="true" v-bind:popValues.sync="scope.row.CUNFANGDDID"
                              v-bind:dailogTitleType="'请选择存放地点'" v-model="scope.row.CUNFANGDDID" autocomplete="off"
                              :disabled="isdisabledjz">
                            </zstars-pop>
                            <zstars-pop :mjjd="false"
                              v-else-if="xjpanduan(scope.row, 'CUNFANGDDID', 'CUNFANGDDIDNEW') && !isdisabledjz"
                              @clearpdclick="okPdqueding($event, scope.row, '1')"
                              @okPdxzdy="okPdqueding($event, scope.row, '1')"
                              v-bind:returnValues="[scope.row.CUNFANGDDIDNEW]" table="basedata_depositary"
                              v-bind:mulit="true" v-bind:popValues.sync="scope.row.CUNFANGDDIDNEW"
                              v-bind:dailogTitleType="'请选择存放地点'" v-model="scope.row.CUNFANGDDIDNEW" autocomplete="off"
                              :disabled="isdisabledjz"></zstars-pop>
                            <div v-else-if="isdisabledjz">
                              {{ cfddFormatter(scope.row, "", scope.row.CUNFANGDDID) }}
                            </div>
                          </template>
                        </el-table-column>
                        <el-table-column label="使用人" :formatter="syrFormatter" min-width="50">
                          <template slot-scope="scope">
                            <zstars-pop v-if="!xjpanduan(scope.row, 'SHIYONGRID', 'SHIYONGRIDNEW')"
                              @clearpdclick="okPdqueding($event, scope.row, '1')"
                              v-bind:returnValues="[scope.row.SHIYONGRID]" table="basedata_personnel"
                              v-bind:mulit="true" v-bind:popValues.sync="scope.row.SHIYONGRID"
                              v-bind:dailogTitleType="'请选择使用人'" v-model="scope.row.SHIYONGRID" autocomplete="off"
                              :disabled="isdisabledjz || ispersonal2 == '1'"></zstars-pop>
                          </template>
                        </el-table-column>
                        <el-table-column label="使用部门" show-overflow-tooltip :formatter="sybmFormatter" min-width="50">
                          <template slot-scope="scope">
                            <zstars-pop :mjjd="false"
                              v-if="!xjpanduan(scope.row, 'SHIYONG_GLBMID', 'SHIYONG_GLBMIDNEW')"
                              @clearpdclick="okPdqueding($event, scope.row, '1')"
                              v-bind:returnValues="[scope.row.SHIYONG_GLBMID]" table="basedata_department"
                              v-bind:mulit="true" v-bind:popValues.sync="scope.row.SHIYONG_GLBMID"
                              v-bind:dailogTitleType="'请选择使用部门'" v-model="scope.row.SHIYONG_GLBMID" autocomplete="off"
                              :disabled="isdisabledjz || ispersonal2 == '1' || !physicalcount">
                            </zstars-pop>
                            <zstars-pop :mjjd="false"
                              v-else-if="xjpanduan(scope.row, 'SHIYONG_GLBMID', 'SHIYONG_GLBMIDNEW') && !isdisabledjz"
                              @clearpdclick="okPdqueding($event, scope.row, '1')"
                              v-bind:returnValues="[scope.row.SHIYONG_GLBMIDNEW]" table="basedata_department"
                              v-bind:mulit="true" v-bind:popValues.sync="scope.row.SHIYONG_GLBMIDNEW"
                              v-bind:dailogTitleType="'请选择使用部门'" v-model="scope.row.SHIYONG_GLBMIDNEW"
                              autocomplete="off"
                              :disabled="isdisabledjz || ispersonal2 == '1' || !physicalcount"></zstars-pop>
                            <div v-else-if="isdisabledjz">
                              {{ sybmFormatter(scope.row, "", scope.row.SHIYONG_GLBMIDNEW || scope.row.SHIYONG_GLBMID)
                              }}
                            </div>
                          </template>
                        </el-table-column>



                        <!-- <el-table-column prop="SHIYONGRID" :formatter="syrFormatter" show-overflow-tooltip label="使用人" min-width="50">
                            <template slot-scope="scope">
                              <el-input v-model="scope.row.SHIYONGRID"  placeholder="">
                              </el-input>
                            </template>
                          </el-table-column>
                          <el-table-column  prop="SHIYONG_GLBMID" :formatter="sybmFormatter"  show-overflow-tooltip label="使用部门" min-width="50">
                            <template slot-scope="scope">
                              <el-input v-model="scope.row.SHIYONG_GLBMID"  placeholder="">
                              </el-input>
                            </template>
                          </el-table-column> -->
                        <el-table-column prop="PANYINGYY" show-overflow-tooltip label="盘盈原因" min-width="50">
                          <template slot-scope="scope">
                            <el-select v-model="scope.row.PANYINGYY" placeholder="请选择" clearable>
                              <el-option v-for="item in pyOptions" :key="item.value" :label="item.label"
                                :value="item.value">
                              </el-option>
                            </el-select>
                          </template>
                        </el-table-column>
                        <el-table-column prop="ZICHANZK" show-overflow-tooltip label="资产状况" min-width="50">
                          <template slot-scope="scope">
                            <el-select v-model="scope.row.ZICHANZK" placeholder="请选择" clearable>
                              <el-option v-for="item in zkOptions" :key="item.value" :label="item.label"
                                :value="item.value">
                              </el-option>
                            </el-select>
                          </template>
                        </el-table-column>
                        <el-table-column prop="BEIZHU" show-overflow-tooltip label="备注" min-width="50">
                          <template slot-scope="scope">
                            <el-input type="textarea" placeholder="请输入内容" v-model="scope.row.BEIZHU"
                              show-word-limit></el-input>
                          </template>
                        </el-table-column>
                        <!-- <el-table-column property="RMK" label="盘点备注" width="160">
                            <template slot-scope="scope">
                              <el-input size="mini" :disabled="isdisabledjz && isdisabledpkbeizhu"
                                v-model="scope.row.BEIZHU" placeholder="请输入内容"
                                @blur="handleedit(scope.$index, scope.row,'3')" style="width: 100%">
                              </el-input>
                            </template>
                          </el-table-column> -->
                        <!-- <template v-for="(col,index) in columns">
                          <el-table-column
                            sortable
                            :show-overflow-tooltip="true"
                            :label="col.DISPLAY_TITLE"
                            :key="`columns_${index}`"
                            :prop="col.FIELD_TITLE"
                            width="200"></el-table-column>
                        </template>
                          <el-table-column label="操作" min-width="30" width="180">
                            <template slot-scope="scope">
                              <el-button
                                v-if="pandianSTATE2 !== '2' && pandianSTATE2 !== '3' && panidnazt !== 2 && panidnazt !== 3"
                                class="zstars-column-btn" type="success" style="color: white;"
                                @click="start(scope.$index, scope.row, '1')">盘存</el-button>
                              <el-button
                                v-if="pandianSTATE2 !== '2' && pandianSTATE2 !== '3' && panidnazt !== 2 && panidnazt !== 3"
                                class="zstars-column-btn disbtn" style="color: white;" type="danger"
                                @click="start(scope.$index, scope.row, '0')">
                                盘亏</el-button>
                            </template>
                          </el-table-column>
                          <el-table-column property="RMK" label="盘点备注" width="120">
                            <template slot-scope="scope">
                              <el-input size="mini" @blur="handleedit(scope.$index, scope.row,'1')"
                                :disabled="isdisabledjz && isdisabledpkbeizhu"
                                v-model="scope.row.BEIZHU" placeholder="请输入内容" style="width: 100%">
                              </el-input>
                            </template>
                          </el-table-column> -->
                      </el-table>
                      <!-- <el-pagination class="zstars-pagination pandianStyle" :class="pandianfy?'panidanfenyestyle':''"
                          background @size-change="handleSizeChangewpd" @current-change="currentChangeSub"
                          :current-page="currentPagewpd" :page-sizes="[10, 20, 50, 100,200]" :page-size="pageSizewpd"
                          layout="total, sizes, prev, pager, next" :total="cardCount">
                        </el-pagination> -->
                    </el-tab-pane>
                  </el-tabs>
                </el-form>
                <el-form v-if="!shituQieHuan">
                  <el-tabs v-model="activeNames">
                    <el-tab-pane class="card-tab" name="1">
                      <span slot="label">
                        已盘点
                        <el-badge :value="tableTotal" size="mini" class="item"></el-badge>
                      </span>
                      <div v-if="!shituQieHuan" class="card-item" v-for="card in tabledatas" :key="card.RECID">
                        <el-card class="box-card">
                          <div slot="header" class="card-header clearfix">
                            <p class="card-bh">卡片编号: {{ card.ZICHANBH }}</p>
                            <el-button size="mini" v-if="pandianSTATE2 !== '2' && pandianSTATE2 !== '3'"
                              :disabled="panDianStateZT == 1" @click="deletePandData(scope.$index, card, '1')"
                              type="text">
                              撤销</el-button>
                          </div>
                          <div class="card-profiles">
                            <svg-icon iconClass="shehetongguo"></svg-icon>
                          </div>
                          <div class="card-title">
                            <p class="title">{{ card.ZICHANMC }}</p>
                            <p>{{ card.PRICE }}</p>
                          </div>
                        </el-card>
                      </div>
                    </el-tab-pane>
                    <el-tab-pane name="0" class="card-tab">
                      <span slot="label">
                        盘亏
                        <el-badge :value="tableTotalpk" size="mini" class="item"></el-badge>
                      </span>
                      <div v-if="!shituQieHuan" class="card-item" v-for="card in tabledataspk" :key="card.RECID">
                        <el-card class="box-card">
                          <div slot="header" class="card-header clearfix">
                            <p class="card-bh">
                              卡片编号: {{ card.ZICHANBH }} 帐- 固-主
                            </p>
                            <el-button size="mini" v-if="pandianSTATE2 !== '2' && pandianSTATE2 !== '3'"
                              :disabled="panDianStateZT == 1" @click="deletePandData(scope.$index, card, '2')"
                              type="text">
                              撤销</el-button>
                          </div>
                          <div class="card-profiles">
                            <svg-icon iconClass="shehetongguo"></svg-icon>
                          </div>
                          <div class="card-title">
                            <p class="title">{{ card.ZICHANMC }}</p>
                            <p>{{ card.PRICE }}</p>
                          </div>
                        </el-card>
                      </div>
                    </el-tab-pane>
                  </el-tabs>
                </el-form>
              </div>
            </div>
          </div>
        </el-tab-pane>
        <el-tab-pane :label="taskItem" disabled class="tasking">
        </el-tab-pane>
      </el-tabs>
      <el-button style="position: absolute;top: 5px;right: 17px;" type="success" icon="el-icon-back" @click="fh"
        size="mini">返回盘点任务</el-button>
      <el-button style="position: absolute;top: 5px;right: 150px;"
        v-if="pandianSTATE2 == '1' && isDanWei && panidnazt !== 2 && panidnazt !== 3 && physicalcount && xzpandian == '1'"
        type="primary" :disabled="panDianStateZT == 1" icon="el-icon-check" @click="submitWC" size="mini">完成盘点
      </el-button>
      <el-button style="position: absolute;top: 5px;right: 260px;" icon="el-icon-upload"
        @click="feedbackButtonVisable = true" size="mini">【导入反馈信息】
      </el-button>
      <el-button style="position: absolute;top: 5px;right: 150px;" type="primary" icon="el-icon-upload"
        v-if="pandianSTATE2 !== '2' && pandianSTATE2 !== '3' && panidnazt !== 2 && panidnazt !== 3 && xzpandian == '2'"
        @click="submitAll" size="mini">提交</el-button>
    </div>
    <div class="wrapper">
      <el-dialog title="反馈信息上传" :visible.sync="feedbackButtonVisable" width="40%" style="margin-top: 5px">
        <el-form label-position="top" ref="form" label-width="300px">

          <el-form-item label="选择要导入的数据！">
            <el-upload class="upload-demo" drag :action="url" :data="{recid:this.receiveData.RECID}" :headers="head" :on-success="handleFeedbackSuccess"
              multiple>
              <i class="el-icon-upload"></i>
              <div class="el-upload__text">
                将文件拖到此处，或
                <em>点击上传</em>
              </div>
              <div class="el-upload__tip" slot="tip">只能上传xls,xlsx文件</div>
            </el-upload>
          </el-form-item>
        </el-form>

        <!-- <div slot="footer" class="dialog-footer">
          <el-button type="primary" @click="ok">确认上传</el-button>
          <el-button @click="feedbackButtonVisable=false" size="mini">关 闭</el-button>
      </div> -->
      </el-dialog>
    </div>
    <component ref="importdata" :is="subPopImportComponent" :excelName="'/static/盘盈模板.xls'" download="盘盈模板.xls"
      sign="资产盘点" :masterId="receiveData.RECID" v-on:exportData="exportData">
    </component>


    <el-dialog title="显示列" width="52%" append-to-body :visible.sync="settingVisable">
      <el-container style="padding: 0px;margin: 0 0px 20px;width: 100%">
            <el-aside width="100%">
                <el-form :inline="true">
                    <el-form-item style="margin-bottom: 0">
                        <el-button-group style="margin-bottom: 2px">
                            <el-button type="primary" size="mini" @click="settingOk">确定</el-button>
                            <el-button type="info" size="mini" @click="settingVisable=false">取消</el-button>
                            <el-button type="primary" size="mini" @click="settingClear">重置</el-button>
                        </el-button-group>
                    </el-form-item>
                </el-form>
                <el-table id="colset" class="zstars-table" size="mini" row-key="NAME" :data="settingDatas">
                    <el-table-column label="序号" type="index">
                    </el-table-column>
                    <el-table-column
                      prop="NAME"
                      label="列名">
                    </el-table-column>
                    <el-table-column
                      prop="SORT"
                      label="排序">
                      <template slot-scope="scope">
                        <el-select size="mini" placeholder="请选择" v-model="scope.row['SORT']" clearable>
                          <el-option key="ASC" label="升序" value="ASC"></el-option>
                          <el-option key="DESC" label="降序" value="DESC"></el-option>
                        </el-select>
                      </template>
                  </el-table-column>
                    <el-table-column
                      :show-overflow-tooltip="true"
                      label="操作">
                      <template slot-scope="scope">
                          <el-button type="primary" size="mini" @click="colUp(scope.row,scope.$index)">上移</el-button>
                          <el-button type="primary" size="mini" @click="colDown(scope.row,scope.$index)">下移</el-button>
                    </template>
                  </el-table-column>
              </el-table>
          </el-aside>
        </el-container>
    </el-dialog>
  </div>
</template>
<script>
import http from "@/util/http.js";
import util from "@/util/util.js";
import common from "@/util/common.js";
const vouchlisttable = () =>
  import("zstars-vue-api/src/components/zstars_vouchlist_com/vouchlist_table");

import vouchlistdemo from "zstars-vue-api/src/components/zstars_vouchlist_com/vouchlist_table";
import Filters from "zstars-vue-api/src/components/zstars_vouchlist_com/filter";
import ExportExcel from "zstars-vue-api/src/components/zstars_vouchlist_com/excel_js/Export2Excel";
import zstarsCardDetail from "@/components/zstars-card-detail";
import rfidcardprint from "../../../components/rfid_cardprint/rfidcardprint.vue";

export default {
  components: {
    Filters,
    vouchlisttable,
    vouchlistdemo,
    rfidcardprint
  },
  data() {
    return {
      settingDatasModel:[{KEY:"CUNFANGDDID",NAME:"存放地点",SORT:"ASC"},{KEY:"SHIYONGRID",NAME:"使用人",SORT:"ASC"},{KEY:"ZICHANBH",NAME:"资产编号",SORT:"ASC"},{KEY:"SHIYONG_GLBMID",NAME:"使用部门",SORT:""},{KEY:"PRICE",NAME:"价值",SORT:""},{KEY:"SHULIANG",NAME:"数量",SORT:""}],
      settingDatas:[],
      settingVisable: false,//列选窗口是否显示
      selectDX: true,
      currentPagewpd: 0,
      isComp: "",
      taskItem: "",
      receiveData: [],
      loading: false,
      shituQieHuan: true,
      isDanWei: false,
      pageSizepk: 20,
      currentPagepk: 0,
      pageSize: 20,
      pageSizewpd: 20,
      currentPage: 0,
      listbillid: "7",
      themeColor: "",
      tabledatas: [],
      ypdSumSHitu: 0,
      pkSumSHitu: 0,
      weipanSHitu: 0,
      cardSum: 0,
      tableTotal: 0,
      tabledataspk: [],
      tableTotalpk: 0,
      subTableData: [],
      dataName: "OLDID",
      styleName: "ZCSTYLEID",
      subSelectData: [],
      defaultPage: { curPage: 1, pageSize: 20, total: 0 },
      personTableName: "basedata_personnel",
      DeptTableName: "basedata_department",
      basedata_assetclassTableName: "basedata_assetclass",
      depositaryName: "basedata_depositary",
      dialogTableVisible: false,
      panDianState: [
        {
          label: "已盘点",
          value: "1"
        },
        { label: "盘亏", value: "0" },
        { label: "盘盈", value: "2" }
      ],
      pyOptions: [{
        value: '1212066696110575616',
        label: '无偿调入'
      }, {
        value: '1212066696286736384',
        label: '已报废'
      }, {
        value: '1212066696320290816',
        label: '2015年之后购买'
      }, {
        value: '1217534651286581248',
        label: '接受捐赠'
      },{
        value: '1222553384832888832',
        label: '无人知晓'
      },{
        value: '1228041105948962816',
        label: '个人自购'
      },{
        value: '1229758663467102208',
        label: '外单位遗留'
      },{
        value: '1229758663538405376',
        label: '外单位暂存'
      },{
        value: '1229758663467102208',
        label: '外单位遗留'
      },{
        value: '1229758663538405376',
        label: '外单位暂存'
      }],
      zkOptions: [{
        value: '1217476633647804416',
        label: '在用'
      }, {
        value: '1217476633752662016',
        label: '待报废'
      }, {
        value: '1217476633790410752',
        label: '闲置'
      }, {
        value: '1217476633832353792',
        label: '无法使用'
      }],
      isjcOptions: [
        {
          value: '1217800079148765184',
          label: '是'
        }, {
          value: '1217800079224262656',
          label: '否'
        }],
      qcjgOptions:[
        {
          value: '1217800434863493120',
          label: '账实相符'
        },
        {
          value: '1217800434892853248',
          label: '信息有变动'
        },
        {
          value: '1217800434918019072',
          label: '盘亏'
        }
      ],
      feedbackButtonVisable: false,
      url: "asset-service/PanDianManageV2/importPanDianData",
      head: {tenant: localStorage.getItem("tenantId"),
        'zstars-auth':localStorage.getItem("zstars-auth")},
      model: {},
      panDianStateZT: "",
      cardCount: 0,
      activeNames: "-1",
      multipleSelection: [],
      title: "",
      isWorkFlow: false,
      downloadhttp: "",
      caption: "请选择未盘点卡片",
      disabled: true,
      enable: true,
      strfilter: "",
      user: "",
      taskOption: [],
      datatime: "",
      activeName: "formData",
      ziChanBianDong_main: {
        PANDIANTASKID: "",
        PANDIANTASKNAME: "",
        ziChanBH: "",
        caiZhengBH: "",
        SHIYONGRID: [],
        SHIYONG_GLBMID: [],
        price_t: "",
        price_e: "",
        // PANDIANJGID:"",
        ziChanMC: "",
        QUDERQ: "",
        QUDERQ_f: "",
        QUDeRQ_h: "",
        startIndex: "",
        endIndex: "",
        permission: "",
        CUNFANGDDID: "",
      },
      ispersonal2: this.$route.query.ispersonal || "",
      num: 1,
      filterValue: {},
      ruleu: {
        taskBH: [
          { required: true, message: "请输入盘点单号", trigger: "blur" },
        ],
        taskName: [
          { required: true, message: "请输入盘点任务名", trigger: "blur" },
        ],
        taskdate: [
          { required: true, message: "请选择盘点日期", trigger: "change" },
        ],
        pandianfs: [
          { required: true, message: "请选择盘点方式", trigger: "change" },
        ],
      },
      getrowkeys(row) {
        return row.ZICHANBH
      },
      height: "calc(100vh - 280px)",
      selectionChecked: [],
      SFqin: ['0'],
      JYyonghu: localStorage.getItem("tenantId") || "",
      pandianSTATE2: this.$route.query.pandianSTATE || "",
      PER: this.$route.query.PER || "",
      BM: this.$route.query.BM || "",
      panidnazt: this.$route.query.panidnazt || "",
      selectYPDdel: "",
      selectYPDdelPK: "",
      label: "",
      pandianfy: false,
      xzpandian: "",
      xs: true,
      daochuValue: '0',
      qbpancun: '0',
      wansuccesspd: '0',
      listpush: [],
      listpush2: [],
      listpush3: [],
      syrlitsnewishow: true,//显示使用人新字段
      sybmlitsnewishow: true,//显示使用部门新字段
      cfddlitsnewishow: true,//显示存放地点新字段
      isdisabledjz: "",
      isdisabledpkbeizhu: "",
      flag: false,
      columns: [],
      dropCol: [],
      associatedTable: 'zc_y_pandiantask_v2',
      inventoryProfit: [],
      inventory: {
        syr: '',
        sybm: '',
      },
      // uploadVis:false,
      // accept:"xlsx",
      // url:"",
      subPopImportComponent: "", //导入弹框
      physicalcount: JSON.parse(sessionStorage.getItem("$user") || ''),
      GUANLIRID: "GUANLIRID",
      deldataVisible: false
    };
  },
  mounted() {
    if (this.$route.query.pandiantaskid) {
      http.$get("asset-service/PanDianManageV2/getPanDianTask", {
        pandiantaskid: this.$route.query.pandiantaskid
      }).then((resq) => {
        sessionStorage.setItem("Task", JSON.stringify(resq.data))
        this.sunber()
        this.quanbuchongzhi()
        this.initTask();
        this.taskChange();
        this.genderbaifen();
        this.getPanDianManage();
        this.getPanYingData()
      })
    } else {
      this.sunber()
      this.quanbuchongzhi()
      this.initTask();
      this.taskChange();
      this.genderbaifen();
      this.getPanDianManage();
      this.getPanYingData()
    }
    this.pandianfy = true
    // this.$nextTick(()=>{
    //   this.toggleSelection()
    // })
    if (sessionStorage.getItem('tenantId') == 'jiaoyu') {
      this.flag = true
    }
    if (this.physicalcount.roleCode) {
      this.physicalcount = this.physicalcount.roleCode.indexOf('DW') != -1
    }
    http.$get("asset-service/PanDianManageV2/fieldType?fieldName=CUNFANGDDID").then((res) => {
      let flag = res.data
      if (flag == "535840524431523843") {
        this.flag = true
      } else {
        this.flag = false
      }
    })
    // let http = window.location.protocol + '//'
    // this.url = http + window.location.host + "/platform/FuJianController/upfile";
  },
  created: function () {
    //加载本地缓存
    this.loadingSetting();
    if (this.$route.query.pandianSTATE == "1") {
      // this.label = '正在进行中:'
      this.label = "盘点任务:"
    } else if (this.$route.query.pandianSTATE == "2") {
      this.label = '已盘点:'
    } else {
      this.label = '已终止:'
    }
    this.user = JSON.parse(sessionStorage.getItem("$user")); // 保存用户到本地会话
    for (let i = 0; i < this.user.roleCode.length; i++) {
      if (this.user.roleCode[i] == 'DW') {
        this.isDanWei = true;
      } else {
        console.log('没有角色权限');
      }
    }
  },
  watch: {
    // SFqin(){
    //   this.handleChange()
    // },
    'ziChanBianDong_main.ziChanBH'(newval, oldval) {
      if (newval != oldval && newval != '') {
        this.sxchange()
      }
    },
    'ziChanBianDong_main.caiZhengBH'(newval, oldval) {
      if (newval != oldval && newval != '') {
        this.sxchange()
      }
    },
    'ziChanBianDong_main.SHIYONGRID'(newval, oldval) {
      if (newval != oldval && newval != '') {
        this.sxchange()
      }
    },
    'ziChanBianDong_main.SHIYONG_GLBMID'(newval, oldval) {
      if (newval != oldval && newval != '') {
        this.sxchange()
      }
    },
    'ziChanBianDong_main.ziChanMC'(newval, oldval) {
      if (newval != oldval && newval != '') {
        this.sxchange()
      }
    },
    'ziChanBianDong_main.price_t'(newval, oldval) {
      if (newval != oldval && newval != '') {
        this.sxchange()
      }
    },
    'ziChanBianDong_main.price_e'(newval, oldval) {
      if (newval != oldval && newval != '') {
        this.sxchange()
      }
    },
    'ziChanBianDong_main.QUDERQ'(newval, oldval) {
      if (newval != oldval && newval != '') {
        this.sxchange()
      }
    },
    'ziChanBianDong_main.QUDERQ_f'(newval, oldval) {
      if (newval != oldval && newval != '') {
        this.sxchange()
      }
    },
    'ziChanBianDong_main.QUDeRQ_h'(newval, oldval) {
      if (newval != oldval && newval != '') {
        this.sxchange()
      }
    },
    // 'ziChanBianDong_main.ziChanBH':{
    //   handler(newval,oldval){
    //     if (this.daochuValue != '1' && this.qbpancun != '1' && this.wansuccesspd != "1") {
    //       this.sxchange()
    //     }
    //   },
    //   mmediate:true,
    //   deep:true
    // },
    tableTotal: function (val) {
      // console.log("tttttt", this.tableTotal, this.cardSum);
      this.ypdSumSHitu = parseInt((this.tableTotal / this.cardSum) * 100);
      // console.log("ypdSumSHitu", this.tableTotal / this.cardSum);
    },
    tableTotalpk: function (val) {
      this.pkSumSHitu = parseInt((this.tableTotalpk / this.cardSum) * 100);
    },
    cardCount: function (val) {
      this.weipanSHitu = parseInt((this.cardCount / this.cardSum) * 100);
    }
  },
  methods: {
    loadingSetting(){
      let colSettingObj = localStorage.getItem("panDianColSetting");
      if(colSettingObj){
        this.settingDatas = JSON.parse(colSettingObj);
      }else{
        this.settingDatas = Object.assign([],this.settingDatasModel);
      }
    },
    settingClear(){
      localStorage.removeItem("panDianColSetting")
      this.settingDatas = Object.assign([],this.settingDatasModel);
      this.settingOk();
    },
    colUp(row,index){
      if(index>0){
        console.log("row==>",row,index);
        this.settingDatas.splice(index, 1)
        this.settingDatas.splice(index-1, 0, row)
      }
    },
    colDown(row,index){
      if(this.settingDatas.length>index){
        this.settingDatas.splice(index, 1)
        this.settingDatas.splice(index+1, 0, row)
      }
    },
    settingOk(){
      this.initYpd();
      this.settingVisable = false;
      localStorage.setItem("panDianColSetting",JSON.stringify(this.settingDatas));
    },
    getOrderBySettingData(dataList){
      var result = "";
      for(let i=0;i<dataList.length;i++){
        if(dataList[i].SORT=="ASC" || dataList[i].SORT=="DESC"){
          result += (dataList[i].KEY+" "+dataList[i].SORT+",");
        }
      }
      return result.substring(0,result.length-1);
    },
    labelPrint() {
      if (this.selectYPDdel.length == 0) {
        this.$notify({
          title: '警告',
          message: '请选择卡片',
          type: 'warning'
        });
        return
      }
      this.$refs.rfidcardprint.getSelectData()
    },
    refreshData() {
      this.getPanYingData()
    },
    //导入成功回调
    handleFeedbackSuccess(res) {
      // console.log("res--->", res);
      if (res.status) {
        this.feedbackButtonVisable = false;
        this.quanbuchongzhi()
        this.$notify({
          title: "导入成功",
          message: res.data,
          type: "success",
          duration: 2000
        });
      } else {
        this.$notify({
          title: "错误",
          message: res.msg,
          type: "warning",
          duration: 0
        });
      }
    },
    sunber() {
      this.taskItem = JSON.parse(sessionStorage.getItem("Task")).PANDIANTASKNAME;
      this.receiveData = JSON.parse(sessionStorage.getItem("Task"));
      this.isComp = this.$route.query.isShow;
      this.pandianSTATE2 = this.$route.query.pandianSTATE || ""
      this.panidnazt = this.$route.query.panidnazt || ""
      this.xzpandian = this.$route.query.xzpandian || ""
      this.isdisabledjz = this.pandianSTATE2 == '2' || this.pandianSTATE2 == '3' ? true : false
      this.isdisabledpkbeizhu = this.pandianSTATE2 == '1' ? false : true
      this.handleChange()
      // if(this.PER){
      //   this.isdisabledjz = true
      //   this.isdisabledpkbeizhu = true
      // }
    },
    submitAll() {
      let _this = this;
      let bodyMaps = {
        "RECID": this.receiveData.RECID
      }
      http.$post("asset-service/PanDianManageV2/sendMessage", bodyMaps).then(resq => {
        if (resq.info.returnMessage == '成功') {
          _this.$notify({
            title: '成功',
            message: '提交成功',
            type: 'success'
          });
        } else {
          // _this.loading = false
          _this.$notify.error({
            title: '错误',
            message: resq.data || resq.info.returnMessage
          });
        }
      })
      // this.receiveData.RECID
    },
    addData() {
      let data = {
        "YUANZCBH": '',
        "ZICHANMC": '',
        "PINPAI": '',
        "GUIGEXH": '',
        "SHULIANG": 0,
        "QUDERQ": null,
        "CUNFANGDDID": '',
        "BEIZHU": '',
        // "SHIYONGRID":this.inventory.syr,
        // "SHIYONG_GLBMID":this.inventory.sybm,
        "SHIYONGRID": '',
        "SHIYONG_GLBMID": '',
        "PANYINGYY": '',
        "ZICHANZK": '',
        "BEIZHU": ''
      }
      this.inventoryProfit.push(data)
    },
    addnwjData() {
      let data = {
        "YUANZCBH": '',
        "ZICHANMC": '内网机',
        "PINPAI": '',
        "GUIGEXH": '长城',
        "SHULIANG": 0,
        "QUDERQ": null,
        "CUNFANGDDID": '',
        "BEIZHU": '',
        // "SHIYONGRID":this.inventory.syr,
        // "SHIYONG_GLBMID":this.inventory.sybm,
        "SHIYONGRID": '',
        "SHIYONG_GLBMID": '',
        "PANYINGYY": '1212066696110575616',
        "ZICHANZK": '',
        "BEIZHU": ''
      }
      this.inventoryProfit.push(data)
    },
    delData() {
      let that = this
      var delDataList = []
      if (this.listpush.length > 0) {
        this.listpush.forEach(item => {
          if (item.RECID) {
            delDataList.push(item)
          }
        })
      }
      if (delDataList.length > 0) {
        http.$post("asset-service/PanDianManageV2/deletePanying", delDataList).then(resq => {
          that.$notify({
            title: '',
            message: '删除成功！',
            type: 'success'
          });
        })
      }
      let inventoryProfit = []
      this.inventoryProfit.forEach(e => {
        this.selectionChecked.indexOf(e)
        if (this.selectionChecked.indexOf(e) == -1) {
          inventoryProfit.push(e)
        }
      })
      this.inventoryProfit = inventoryProfit
      this.$refs.multipleTable.clearSelection()
      this.selectionChecked = []
      this.deldataVisible = false
    },
    billLoading(){
      var allloading = this.$loading({
          lock: true,
          fullscreen: false,
          text: "处理中...",
          spinner: 'el-icon-loading',
        });
        setTimeout(() => {
          if(allloading)allloading.close();
        }, 60000);
      return allloading;
    },
    savainventory() {
      let _this = this;
      let bodyMaps = {
        "MASTERID": this.receiveData.RECID,
        "isdefault": "0",
        "zc_y_pandiantaskadd_v2": this.inventoryProfit
      }
      var alloading = this.billLoading();
      http.$post("asset-service/PanDianManageV2/addPanying", bodyMaps).then(resq => {
        if(alloading) alloading.close();
        if (resq.info.returnMessage == '成功') {
          _this.$notify({
            title: '成功',
            message: '保存成功',
            type: 'success'
          });
          this.getPanYingData()
        } else {
          // _this.loading = false
          _this.$notify.error({
            title: '错误',
            message: resq.data || resq.info.returnMessage
          });
        }
      })
    },
    inventoryImport() {
      this.subPopImportComponent = this.common({
        actionclass: "/button/billImport"
      });
    },
    common(data) {
      return common.popActionModal(data);
    },
    exportData(e) {
      this.getPanYingData()
    },
    getPanYingData() {
      if (this.ispersonal2 == "1") {
        this.ziChanBianDong_main.permission = "GR";
      } else {
        this.ziChanBianDong_main.permission = "BM";
      }
      let CUNFANGDDID = this.ziChanBianDong_main.CUNFANGDDID
      let ZICHANMC = this.ziChanBianDong_main.ziChanMC
      let SHIYONGRID = this.ziChanBianDong_main.SHIYONGRID
      if (SHIYONGRID.length == 0) {
        SHIYONGRID = ""
      }
      let SHIYONG_GLBMID = this.ziChanBianDong_main.SHIYONG_GLBMID
      let query = {
        MASTERID: this.receiveData.RECID,
        PER: this.PER,
        permission: this.ziChanBianDong_main.permission,
        CUNFANGDDID,
        ZICHANMC,
        SHIYONGRID,
        SHIYONG_GLBMID,
        isZstars: "1"
      }
      http.$post("asset-service/PanDianManageV2/queryPanying", query).then((res) => {
        this.inventoryProfit = res.data || []
        if (this.inventoryProfit.length > 0) {
          this.inventoryProfit.forEach(item => {
            if (item.QUDERQ != "" && item.QUDERQ != null && item.QUDERQ != undefined) {
              item.QUDERQ = this.formatDate(item.QUDERQ)
            }
          })
        }
      })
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
    getPanDianManage(type) {
      http.$get("asset-service/PanDianManageV2/obtainPanDianField", { billDefine: "1166778422559510528" }).then((res) => {
        this.loading = false
        let _this = this;
        if (type == "4") {
          this.columns = res.data.zc_y_pandiantaskadd_v2;
        } else {
          this.columns = res.data.zc_y_pandiantaskdetail_v2;
        }
      })
    },
    xjpanduan(row, val, val2) {
      if (row[val] == null && row[val2] != null || row[val] != null && row[val2] != null) {
        return true
      }
      return false
    },
    okPdqueding(val, row, type) {
      this.handleedit(val, row, type)
    },
    usering(val, row, type) {
      val = {
        OLDID: val,
        table: "basedata_personnel"
      }
      this.handleedit(val, row, type)
    },
    departmenting(val, row, type) {
      val = {
        OLDID: val,
        table: "basedata_department"
      }
      this.handleedit(val, row, type)
    },
    CUNFANGDDIDchange(value, row, type) { //存放地点
      let parms = {
        value,
        biaoshi: 'CUNFANGDDID'
      }
      this.handleedit(parms, row, type)
    },
    toggleSelection() {
      if (!this.listpush2 && !this.listpush && !this.listpush3) {
        return
      }
      if (this.listpush.length <= 0) {
        this.$refs.ziChanBianDong_dt_table1.clearSelection();
        return
      } else {
        this.listpush.forEach(item => {
          this.$nextTick(() => {
            this.subTableData.find(obj => {
              if (item.ZICHANBH == obj.ZICHANBH) {
                this.$refs.ziChanBianDong_dt_table1.toggleRowSelection(obj, true);
              }
            })
          })
        })
      }
      if (this.listpush2.length <= 0) {
        this.$refs.ziChanBianDong_dt_table2.clearSelection();
        return
      } else {
        this.listpush2.forEach(item => {
          this.$nextTick(() => {
            this.tabledatas.find(obj => {
              if (item.ZICHANBH == obj.ZICHANBH) {
                this.$refs.ziChanBianDong_dt_table2.toggleRowSelection(obj, true);
              }
            })
          })
        })
      }
      if (this.listpush3.length <= 0) {
        this.$refs.ziChanBianDong_dt_table3.clearSelection();
        return
      } else {
        this.listpush3.forEach(item => {
          this.$nextTick(() => {
            this.tabledataspk.find(obj => {
              if (item.ZICHANBH == obj.ZICHANBH) {
                this.$refs.ziChanBianDong_dt_table3.toggleRowSelection(obj, true);
              }
            })
          })
        })
      }
    },
    fh() {
      this.$router.go(-1)
    },
    tablecellstyle({ row, rowIndex }) {
    },
    tablerowstyle({ row, rowIndex }) {
    },
    tableRowClassName({ row, rowIndex }) {
    },
    expcard(type) {
      let newArr
      if (type != "1") {
        newArr =
          [
            { SHOWIT: 1, TYPE: null, FIELDNAME: 'ZICHANBH', COLUMNTEXT_NEW: '资产编号' },
            { SHOWIT: 1, TYPE: null, FIELDNAME: 'ZICHANMC', COLUMNTEXT_NEW: '资产名称' },
            { SHOWIT: 1, TYPE: null, FIELDNAME: this.JYyonghu == 'jiaoyu' ? 'ZICHANJIAOYUFLID' : 'ZICHANFLID', COLUMNTEXT_NEW: '资产分类', FORMATTER: "zcflFormatter" },
            { SHOWIT: 1, TYPE: null, FIELDNAME: 'GUIGEXH', COLUMNTEXT_NEW: '规格型号' },
            { SHOWIT: 1, TYPE: null, FIELDNAME: 'PRICE', COLUMNTEXT_NEW: '价值', FORMATTER: "moneyFormatter" },
            { SHOWIT: 1, TYPE: null, FIELDNAME: 'SHIYONGRID', COLUMNTEXT_NEW: '使用人', FORMATTER: "syrFormatter" },
            { SHOWIT: 1, TYPE: null, FIELDNAME: 'SHIYONG_GLBMID', COLUMNTEXT_NEW: '使用部门', FORMATTER: "sybmFormatter" },
            { SHOWIT: 1, TYPE: null, FIELDNAME: 'CUNFANGDDID', COLUMNTEXT_NEW: '存放地点' },
            { SHOWIT: 1, TYPE: null, FIELDNAME: 'SHULIANG', COLUMNTEXT_NEW: '数量', FORMATTER: 'sum' },
            { SHOWIT: 1, TYPE: null, FIELDNAME: 'ISAPP', COLUMNTEXT_NEW: '是否手机盘点' },
            { SHOWIT: 1, TYPE: null, FIELDNAME: 'QUDERQ', COLUMNTEXT_NEW: '取得日期', FORMATTER: "tempFamtter" },
            { SHOWIT: 1, TYPE: null, FIELDNAME: 'PANDIANR', COLUMNTEXT_NEW: '盘点人', FORMATTER: "syrFormatter" },
            { SHOWIT: 1, TYPE: null, FIELDNAME: 'PANDIANTIME', COLUMNTEXT_NEW: '盘点时间' },
            { SHOWIT: 1, TYPE: null, FIELDNAME: 'BEIZHU', COLUMNTEXT_NEW: '盘点备注' },
          ]
      } else {
        newArr =
          [
            { SHOWIT: 1, TYPE: null, FIELDNAME: 'ZICHANBH', COLUMNTEXT_NEW: '资产编号' },
            { SHOWIT: 1, TYPE: null, FIELDNAME: 'ZICHANMC', COLUMNTEXT_NEW: '资产名称' },
            { SHOWIT: 1, TYPE: null, FIELDNAME: this.JYyonghu == 'jiaoyu' ? 'ZICHANJIAOYUFLID' : 'ZICHANFLID', COLUMNTEXT_NEW: '资产分类', FORMATTER: "zcflFormatter" },
            { SHOWIT: 1, TYPE: null, FIELDNAME: 'GUIGEXH', COLUMNTEXT_NEW: '规格型号' },
            { SHOWIT: 1, TYPE: null, FIELDNAME: 'PRICE', COLUMNTEXT_NEW: '价值', FORMATTER: "moneyFormatter" },
            { SHOWIT: 1, TYPE: null, FIELDNAME: 'SHIYONGRID', COLUMNTEXT_NEW: '使用人', FORMATTER: "syrFormatter" },
            { SHOWIT: 1, TYPE: null, FIELDNAME: 'SHIYONG_GLBMID', COLUMNTEXT_NEW: '使用部门', FORMATTER: "sybmFormatter" },
            { SHOWIT: 1, TYPE: null, FIELDNAME: 'CUNFANGDDID', COLUMNTEXT_NEW: '存放地点' },
            { SHOWIT: 1, TYPE: null, FIELDNAME: 'SHULIANG', COLUMNTEXT_NEW: '数量', FORMATTER: 'sum' },
            { SHOWIT: 1, TYPE: null, FIELDNAME: 'ISAPP', COLUMNTEXT_NEW: '是否手机盘点' },
            { SHOWIT: 1, TYPE: null, FIELDNAME: 'QUDERQ', COLUMNTEXT_NEW: '取得日期', FORMATTER: "tempFamtter" },
            // { SHOWIT: 1, TYPE: null, FIELDNAME: 'PANDIANR', COLUMNTEXT_NEW: '盘点人', FORMATTER: "syrFormatter" },
            // { SHOWIT: 1, TYPE: null, FIELDNAME: 'PANDIANTIME', COLUMNTEXT_NEW: '盘点时间'},
            { SHOWIT: 1, TYPE: null, FIELDNAME: 'BEIZHU', COLUMNTEXT_NEW: '盘点备注' },
          ]
      }
      if (type == "1") {
        this.handleDownload(newArr, this.selectionChecked, type)
      } else if (type == "2") {
        this.handleDownload(newArr, this.selectYPDdel, type)
      } else {
        this.handleDownload(newArr, this.selectYPDdelPK, type)
      }
    },
    quanbuchongzhi() {
      this.pandancz()
      this.initYpd();
      this.pankuicz()
      this.initpk();
      this.wpandiancz()
      this.genderbaifen();
      this.getPanYingData()
    },
    handleDownload(columnsdata, expdata, type) {
      import('zstars-vue-api/src/components/zstars_vouchlist_com/excel_js/Export2Excel').then(excel => {
        var tHeader = [];
        var filterVal = [];
        var title = [];
        var columns = columnsdata
        for (let i in columns) {
          if (columns[i].SHOWIT == '1' && columns[i].TYPE == null) {
            tHeader.push(columns[i].COLUMNTEXT_NEW);
            filterVal.push(columns[i].FIELDNAME);
            if (i == 0) {
              if (type == "1") {
                title.push("资产盘点(未盘点)")
              } else if (type == "2") {
                title.push("资产盘点(已盘点)")
              } else {
                title.push("资产盘点(盘亏)")
              }
            } else {
              title.push('');
            }
            for (let v in expdata) {
              expdata.forEach(item => {
                item.PRICE = Number(item.PRICE)
              })
              var fora = columns[i].FORMATTER;
              if (fora != "" && fora != undefined && fora != null) {
                //数值类型输出时不格式化
                if (fora == 'billDefineFormatterExcel') {
                  expdata[v][columns[i].FIELDNAME] = this[fora](expdata[v]);
                } else if (fora == 'yeWuRqFormatterExcel') {
                  expdata[v][columns[i].FIELDNAME] = this[fora](expdata[v]);
                }
                else {
                  if (fora != "$MONEYTABLEFORMATTER") {
                    expdata[v][columns[i].FIELDNAME] = this[fora](v, columns[i].FIELDNAME, expdata[v][columns[i].FIELDNAME]);
                  }
                }
              }
              expdata[v]["XH"] = ++v;
            }
          }
        }
        const list = expdata
        const data = this.formatJson(filterVal, list)
        data.map(item => {
          item.map((i, index) => {
            if (!i) {
              item[index] = ''
            }
          })
        })
        var colmax = "";
        for (var i = 0; i < tHeader.length; i++) {
          colmax = String.fromCharCode((65 + i));
        }
        const merges = ['A1:' + colmax + '1']
        if (type == "1") {
          var filename = "资产盘点(未盘点)"
        } else if (type == "2") {
          var filename = "资产盘点(已盘点)"
        } else {
          var filename = "资产盘点(盘亏)"
        }
        excel.export_json_to_excel({
          title: title,
          header: tHeader,
          data,
          merges,
          filename: filename,
          autoWidth: true,
          bookType: 'xlsx'
        })
        this.exportData = []
        // this.loading = false
        if (type == "1") {
          this.genderbaifen();
        } else if (type == "2") {
          this.pandancz()
          this.initYpd();
        } else {
          this.pankuicz()
          this.initpk();
        }
      })
    },
    formatJson(filterVal, jsonData) {
      return jsonData.map(v => filterVal.map(j => v[j]))
    },
    downloadZipFile(filename, res) {   //压缩包
      let blob = new Blob([res], { type: 'application/zip' });
      if (window.navigator.msSaveOrOpenBlob) {
        //兼容ie
        window.navigator.msSaveBlob(blob, filename);
      } else {
        const link = document.createElement('a');
        link.style.display = 'none';
        link.href = URL.createObjectURL(blob);
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link)
      }
    },
    downloadExcelFile(filename, res) { //表格
      let blob = new Blob([res], { type: 'application/vnd.ms-excel' });
      if (window.navigator.msSaveOrOpenBlob) {
        //兼容ie
        window.navigator.msSaveBlob(blob, filename);
      } else {
        const link = document.createElement('a');
        link.style.display = 'none';
        link.href = URL.createObjectURL(blob);
        // console.log("herf:" + link.href);
        link.setAttribute('download', filename);
        // console.log("link", link);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link)
      }
    },
    daochu(filename) {
      if (!filename) {
        return
      }
      let testxlsx = /\.xls(x)?$/i, testzip = /\.zip?$/i
      if (testzip.test(filename)) {
        _this.downloadZipFile(filename, resq);
      }
      if (testxlsx.test(filename)) {
        _this.downloadExcelFile(filename, resq);
      }
    },
    QBdaochu(type) {
      let _this = this
      let partial = []
      if (this.selectionChecked.length > 0) {
        this.selectionChecked.forEach(e => {
          partial.push(e.RECID)
        })
      }
      this.ziChanBianDong_main.detailrecids = partial
      this.ziChanBianDong_main.isZstars= "1"
      http.$postBlob('../asset-service/PanDianManageV2/exportPandianDetailsDataToExcel', this.ziChanBianDong_main).then(res => {
        this.loading = false
        if (res) {
          // console.log(type,'type');
          // console.log(res,'res');
          // let filenameyanz = localStorage.getItem("download-filename") || ""
          // let testxlsx = /\.xls(x)?/gi, testzip = /\.zip?/gi
          if (type == 1) {
            var filename = "资产盘点(未盘点)";
            filename = decodeURIComponent(filename);
            _this.downloadExcelFile(filename, res);
            // if (testzip.test(filenameyanz)) {
            //   _this.downloadZipFile(filename, res);
            // }
            // console.log(testxlsx.test(filenameyanz),'testxlsx.test(filenameyanz)');
            // if (testxlsx.test(filenameyanz)) {
            //   _this.downloadExcelFile(filename, res);
            // }
            // if (this.cardCount >= 10000) {
            //   // var filename = localStorage.getItem("download-filename");
            //   // filename = decodeURIComponent(filename);
            //   // debugger
            //   this.daochu(filename)
            //   // this.downloadZipFile(filename, res);
            // } else {
            //   this.downloadExcelFile(filename, res);
            // }
          } else if (type == 2) {
            var filename = "资产盘点(已盘点)";
            filename = decodeURIComponent(filename);
            _this.downloadExcelFile(filename, res);
            // if (testzip.test(filenameyanz)) {
            //   _this.downloadZipFile(filename, res);
            // }
            // if (testxlsx.test(filenameyanz)) {
            //   _this.downloadExcelFile(filename, res);
            // }
            // if (this.tableTotal >= 10000) {
            //   // debugger
            // // var filename = localStorage.getItem("download-filename");
            // //   filename = decodeURIComponent(filename);
            //   this.daochu(filename)
            // } else {
            //   this.downloadExcelFile(filename, res);
            // }
          } else {
            var filename = "资产盘点(盘亏)";
            filename = decodeURIComponent(filename);
            _this.downloadExcelFile(filename, res)
            // if (testzip.test(filenameyanz)) {
            //   _this.downloadZipFile(filename, res);
            // }
            // if (testxlsx.test(filenameyanz)) {
            //   _this.downloadExcelFile(filename, res);
            // }
            // if (this.tableTotalpk >= 10000) {
            // // var filename = localStorage.getItem("download-filename");
            // //   filename = decodeURIComponent(filename);
            //   this.daochu(filename)
            // } else {
            //   this.downloadExcelFile(filename, res);
            // }
          }
          this.daochuValue = "0"
        }
      })
    },
    DC(type) {
      this.ziChanBianDong_main.endIndex = this.cardCount
      this.ziChanBianDong_main.endIndexPK = this.tableTotalpk
      this.ziChanBianDong_main.endIndexYPD = this.tableTotal
      this.daochuValue = '1'
      if (type == "1") {  //未盘点
        // console.log('this', this.defaultPage.total);
        this.ziChanBianDong_main.pandianExportState = 0
        this.ziChanBianDong_main.startIndexYPD = 0
        // if (this.selectionChecked.length == 0) {
        this.loading = true
        this.QBdaochu(type)
        // } else {
        //   this.expcard(type)
        // }
      } else if (type == "2") { //已盘点
        this.ziChanBianDong_main.pandianExportState = 1
        this.ziChanBianDong_main.startIndexYPD = 0
        this.ziChanBianDong_main.endIndex = this.defaultPage.total
        this.ziChanBianDong_main.endIndexPK = this.tableTotalpk
        this.ziChanBianDong_main.endIndexYPD = this.tableTotal
        // if (this.selectYPDdel.length == 0) {
        this.loading = true
        this.QBdaochu(type)
        // } else {
        //   this.expcard(type)
        // }
      } else if (type == "4") { //盘盈
        if (this.ispersonal2 == "1") {
          this.ziChanBianDong_main.permission = "GR";
        } else {
          this.ziChanBianDong_main.permission = "BM";
        }
        let CUNFANGDDID = this.ziChanBianDong_main.CUNFANGDDID
        let ziChanBH = this.ziChanBianDong_main.ziChanBH
        // let SHIYONGRID = this.ziChanBianDong_main.SHIYONGRID
        let SHIYONG_GLBMID = this.ziChanBianDong_main.SHIYONG_GLBMID
        let query = {
          "isNewExport": "1",
          MASTERID: this.receiveData.RECID,
          PER: this.PER,
          permission: this.ziChanBianDong_main.permission,
          CUNFANGDDID,
          ziChanBH,
          SHIYONG_GLBMID
        }
        http.$postBlob("asset-service/PanDianManageV2/exportPanying", query).then(resq => {
          // console.log(resq,'resqresqresqresq');
          if (resq) {
            var filename = "资产盘盈";
            filename = decodeURIComponent(filename);
            this.downloadExcelFile(filename, resq);
          }
        })
      } else { //盘亏
        this.ziChanBianDong_main.pandianExportState = 2
        this.ziChanBianDong_main.startIndexYPD = 0
        this.ziChanBianDong_main.endIndex = this.defaultPage.total
        this.ziChanBianDong_main.endIndexPK = this.tableTotalpk
        this.ziChanBianDong_main.endIndexYPD = this.tableTotal
        // if (this.selectYPDdelPK.length == 0) {
        this.loading = true
        this.QBdaochu(type)
        // } else {
        //   this.expcard(type)
        // }
      }
    },
    handleChange(val) {
      if (val == "1") {
        this.height = "calc(100vh - 470px)"
      } else {
        this.height = "calc(100vh - 280px)"
      }
      this.pandianfy = false
    },
    sxchange() {
      this.initYpd();
      this.initpk();
      this.genderbaifen();
    },
    chongzhi() {
      this.ziChanBianDong_main = {
        PANDIANTASKID: this.receiveData.RECID,
        PANDIANTASKNAME: JSON.parse(sessionStorage.getItem("Task")).PANDIANTASKNAME,
        ziChanBH: "",
        caiZhengBH: "",
        SHIYONGRID: [],
        SHIYONG_GLBMID: [],
        price_t: "",
        price_e: "",
        // PANDIANJGID:"",
        ziChanMC: "",
        QUDERQ: "",
        QUDERQ_f: "",
        QUDeRQ_h: "",
        startIndex: "",
        endIndex: "",
        permission: "",
      };
      this.xs = false
      this.$nextTick(() => {
        this.xs = true
      })
      // this.$emit("resetfilter");
      this.initTableCardSub()
      this.quanbuchongzhi()
      // this.tabledatas = [];
      // this.tabledataspk = [];
      // this.subTableData = [];
      // this.cardCount = 0;
      // this.tableTotal = 0
      // this.tableTotalpk = 0
      // this.genderbaifen();
    },
    riqiChange() {
      if (!this.ziChanBianDong_main.QUDERQ && !this.ziChanBianDong_main.QUDERQ) {
        this.ziChanBianDong_main.QUDERQ_f = ""
        this.ziChanBianDong_main.QUDeRQ_h = ""
        return
      }
      var startTime = this.ziChanBianDong_main.QUDERQ[0];
      var endTime = this.ziChanBianDong_main.QUDERQ[1];
      this.ziChanBianDong_main.QUDERQ_f = startTime;
      this.ziChanBianDong_main.QUDeRQ_h = endTime;
      if (startTime > this.enddata) {
        this.$notify({
          title: '警告',
          message: '开始时间不能大于当前业务日期',
          type: 'warning',
          duration: 3000
        });
        this.ziChanBianDong_main.QUDERQ[0] = ""
      } else if (endTime > this.enddata) {
        this.$notify({
          title: '警告',
          message: '结束时间不能大于当前业务日期',
          type: 'warning',
          duration: 3000
        });
        this.ziChanBianDong_main.QUDERQ[1] = ""
      } else {
        var startTime = this.ziChanBianDong_main.QUDERQ[0];
        this.ziChanBianDong_main.QUDERQ_f = startTime;
        var endTime = this.ziChanBianDong_main.QUDERQ[1];
        this.ziChanBianDong_main.QUDeRQ_h = endTime;
      }
      // delete this.ziChanBianDong_main.QUDERQ;
    },
    getCommon: function (data) {
      return common.popActionModal(data);
    },
    handleLink() {
      // this.$router.push('/front/pandian_help')
      let routerdata = this.$router.resolve({
        name: "pandian_help",
      });
      window.open(routerdata.href, "_blank");
    },
    getSum() {
      let _this = this;
      // console.log('this.ziChanBianDong_main>>>>>>>', this.ziChanBianDong_main);
      http
        .$post("../asset-service/PanDianManageV2/queryPandianCount", this.ziChanBianDong_main, {
          timeout: 10000 * 60 * 20,
        })
        .then(function (resq) {
          // console.log("cardSum", resq);
          _this.cardSum = resq.data;
          // console.log("总数量", resq);
          _this.genderbaifen();
        });
    },
    handleedit(val, row, beizhuState) { //盘点备注
      let _this = this;
      let BEIZHU, pinpainew, guigexhnew, shiyongrIdNew, shiyong_bmIdNew, cunfangddIdNew, guanlirIdNew, ZICHANZK, QINGCHAJG, SJJCXZC;
      var detailArr = []
      if (val['table'] && val['table'] == "basedata_personnel") {
        shiyongrIdNew = val['OLDID']
        guanlirIdNew = val['OLDID']
      }
      if (val['table'] && val['table'] == "basedata_department") {
        shiyong_bmIdNew = val['OLDID']
      }

      if (val['table'] && val['table'] == 'basedata_depositary') {
        cunfangddIdNew = val['OLDID']
      }

      if (val['biaoshi'] && val['biaoshi'] == 'CUNFANGDDID') {
        cunfangddIdNew = val['value']
      }

      if (row.hasOwnProperty('BEIZHU')) {
        BEIZHU = row.BEIZHU
      }
      if (row.hasOwnProperty('PINPAI')) {
        pinpainew = row.PINPAI
      }
      if (row.hasOwnProperty('GUIGEXH')) {
        guigexhnew = row.GUIGEXH
      }
      if (row.hasOwnProperty('ZICHANZK')) {
        ZICHANZK = row.ZICHANZK
      }
      if (row.hasOwnProperty('QINGCHAJG')) {
        QINGCHAJG = row.QINGCHAJG
      }
      if (row.hasOwnProperty('SJJCXZC')) {
        SJJCXZC = row.SJJCXZC
      }
      detailArr.push(row)
      _this.loading = true
      var data = {
        "MASTERID": row.MASTERID,
        "ORGID": row.ORGID,
        "ZICHANBH": row.ZICHANBH,
        BEIZHU,
        ZICHANZK,
        QINGCHAJG,
        SJJCXZC,
        shiyong_bmIdNew,
        cunfangddIdNew,
        pinpainew,
        guigexhnew,
        "beizhuState": beizhuState,
        "detailArr": detailArr,
        "isupdate": '1'
      }
      if (this.GUANLIRID == "GUANLIRID") {
        data.guanlirIdNew = guanlirIdNew
      } else {
        data.shiyongrIdNew = shiyongrIdNew
      }
      http.$post("../asset-service/PanDianManageV2/pandianDetailSaveOrUpdateBeizhu", data)
        .then(function (resq) {
          if (resq.info.returnMessage == '成功') {
            _this.$notify({
              title: '成功',
              message: '修改成功',
              type: 'success'
            });
          } else {
            // _this.loading = false
            _this.$notify.error({
              title: '错误',
              message: resq.data || resq.info.returnMessage
            });
          }
          if (_this.num == "1") {
            _this.genderbaifen();
          } else if (_this.num == "2") {
            _this.initYpd();
          } else {
            _this.initpk();
          }
        });
    },
    getSummaries(param) {
      const { columns, data } = param;
      const sums = [];
      columns.forEach((column, index) => {
        if (index === 1) {
          sums[index] = "合计";
          return;
        }
        const values = data.map((item) => Number(item[column.property]));
        if (
          column.property == "PRICE" || column.property == "SHULIANG" &&
          !values.every((value) => isNaN(value))
        ) {
          sums[index] = values.reduce((prev, curr) => {
            const value = Number(curr);

            if (!isNaN(value)) {
              return prev + curr;
            } else {
              return prev;
            }
          }, 0);

          sums[index] += " ";
        } else {
          sums[index] = "-";
        }
      });
      // console.log('sums',sums);
      for (var i = 0; i < sums.length; i++) {
        if (
          sums[i] != null &&
          sums[i] != undefined &&
          sums[i] != "-" &&
          sums[i] != "合计"
        ) {
          if (i == 6) {
            sums[i] = util.formatMoney(sums[i]);
          } else {
            sums[i] = parseInt(sums[i]);
          }

          // if(i==6){
          //   sums[i]=util.formatMoney(sums[i]);
          // }else{
          //   sums[i]='-';
          // }
        }
      }
      // console.log('sums', sums);
      return sums;
    },
    taskChange() {
      this.loading = true
      this.taskOption = []
      this.taskOption.push(this.receiveData);
      // console.log("this.taskOption", this.taskOption);
      this.ziChanBianDong_main.PANDIANTASKID = this.receiveData.RECID;
      var taskRecid = this.ziChanBianDong_main.PANDIANTASKID;
      for (var i = 0; i < this.taskOption.length; i++) {
        if (taskRecid == this.taskOption[i].RECID) {
          this.ziChanBianDong_main.panDianDate = this.$FORMATTER_DATETEMP(
            null,
            null,
            this.taskOption[i].CREATETIME
          );
          this.ziChanBianDong_main.PANDIANTASKNAME = this.taskOption[
            i
          ].PANDIANTASKNAME;
        }
      }
      this.getSum();
    },
    genderbaifen() {
      // this.initYpd();
      // this.initpk();
      // this.initPanDianState();
      let _this = this;
      // _this.loading = true
      // this.ziChanBianDong_main.PANDIANTASKID = _this.receiveData.RECID;
      if (this.PER || '') {
        this.ziChanBianDong_main.PER = this.PER;
        this.ziChanBianDong_main.PANDIANTASKNAME = JSON.parse(sessionStorage.getItem("Task")).NAME;
        this.ziChanBianDong_main.PANDIANTASKID = JSON.parse(sessionStorage.getItem("Task")).PANDIANTASKID
      }
      if (this.daochuValue != "1") {
        this.ziChanBianDong_main.startIndex = this.defaultPage.curPage;
        this.ziChanBianDong_main.endIndex = this.defaultPage.pageSize;
      }
      if (this.ispersonal2 == "1") {
        this.ziChanBianDong_main.permission = "GR";
      } else {
        this.ziChanBianDong_main.permission = "BM";
      }
      this.ziChanBianDong_main.PANDIANTASKID = _this.receiveData.RECID;
      this.ziChanBianDong_main.PANDIANTASKNAME = JSON.parse(sessionStorage.getItem("Task")).PANDIANTASKNAME;
      http
        .$post("../asset-service/PanDianManageV2/listWeiPandianList", this.ziChanBianDong_main, {
          timeout: 10000 * 60 * 20,
        })
        .then(function (resq) {
          _this.loading = false
          if (resq.data) {
            _this.subTableData = resq.data.rows;
            sessionStorage.setItem("BEIZHU", JSON.stringify(_this.subTableData))
            _this.defaultPage.total = parseInt(resq.data.total);
            _this.cardCount = _this.defaultPage.total;
            _this.toggleSelection()
          }
          // _this.loading = false
          // _this.dialogTableVisible = true;
        });
    },
    xzclear() {
      this.listpush = []
      this.listpush2 = []
      this.listpush3 = []
    },
    modeCardlShow(num) {
      // console.log(num,'num');
      this.num = num
      // this.isdisabledjz = num == '2' &&  this.pandianSTATE2 == 1 ? false : true
      this.isdisabledjz = this.pandianSTATE2 == 1 ? false : true
      this.isdisabledpkbeizhu = this.pandianSTATE2 == '1' ? false : true
      if (this.taskItem != "") {
        if (num === "1") {
          this.loading = true
          // this.getPanDianManage(num)
          this.wpandiancz()
          this.xzclear()
          this.genderbaifen();
        } else if (num === "2") {
          this.loading = true
          this.pandancz()
          this.xzclear()
          this.initYpd();
        } else if (num === "4") {
          // this.loading = true
          // this.getPanDianManage(num)
        } else {
          this.loading = true
          this.pankuicz()
          this.xzclear()
          this.initpk();
        }
        this.pandianfy = false
      } else {
        this.$notify({
          title: "警告⚠️",
          message: "请选择盘点任务",
          type: "warning",
          duration: 2000,
        });
      }
    },
    pankuicz() {
      this.selectYPDdelPK = []
      this.currentPagepk = 1
      this.pageSizepk = 20
      this.ziChanBianDong_main.startIndex = "1"
      this.defaultPage.curPage = 1;
      this.defaultPage.pageSize = 20;
    },
    pandancz() {
      this.selectYPDdel = []
      this.currentPage = 1
      this.pageSize = 20
      this.defaultPage.curPage = 1;
      this.defaultPage.pageSize = 20
      this.ziChanBianDong_main.startIndex = "1"
    },
    wpandiancz() {
      this.selectionChecked = []
      this.currentPagewpd = 1
      this.pageSizewpd = 20
      this.defaultPage.curPage = 1;
      this.defaultPage.pageSize = 20
      this.ziChanBianDong_main.startIndex = "1"
    },
    // progClick(obje) {
    //   this.activeNames = obje;
    // },
    // addForm() {
    //   this.dialogTableVisible = true;
    //   this.title = "增加盘点任务";
    // },
    // updateForm() {
    //   this.dialogTableVisible = true;
    //   this.title = "修改盘点任务";

    //   // console.info(this.multipleSelection);
    //   // console.info(this.$refs.multipleTable.tabledatas);
    //   // console.info(this.$refs.multipleTable);
    // },
    initTask() {
      let _this = this;
      this.ziChanBianDong_main.STATE = "1";
      http
        .$post("../asset-service/PanDianManageV2/getPanDianTask", this.ziChanBianDong_main)
        .then(function (resq) {
          _this.taskOption = resq.data;
        });
      http
        .$get("../asset-service/PanDianManageV2/userField?billDefine=1166778422559510528")
        .then((resq) => {
          this.GUANLIRID = resq.data
        });
    },

    initPanDianState() {
      let _this = this;
      _this.loading = true
      http
        .$post("../asset-service/PanDianManageV2/queryPanDianState", this.ziChanBianDong_main, {
          timeout: 10000 * 60 * 20,
        })
        .then(function (resq) {
          _this.loading = false
          // console.log("盘点状态",resq);
          if (resq.length != 0) {
            _this.panDianStateZT = resq[0].SHENHEZT;
          } else {
            _this.panDianStateZT = 0; //如果查询状态没有查询到，设置按钮可以编辑
          }
        });
    },
    start(index, row, type) {
      // this.loading = true;
      console.log("备注保存----", index, row, type)
      this.subSelectData = [];
      this.subSelectData.push(row);
      if (type == "0") {
        this.pankui(index, row, "3")
      }
      this.weiPan(index, type, row);
    },
    pankui(index, row, beizhuState) {
      let _this = this;
      var detailArr = []
      // this.beizhuZD = row.BEIZHU
      detailArr.push(row)
      _this.loading = true
      // console.log("备注保存----", row)
      // console.log("beizhuState",beizhuState);
      var data = {
        "MASTERID": row.MASTERID,
        "ORGID": row.ORGID,
        "ZICHANBH": row.ZICHANBH,
        "beizhu": row.BEIZHU,
        "beizhuState": beizhuState,
        "detailArr": detailArr
      }
      // console.log("this.input1",this.input1);
      // if (this.num === "1") {
      //   data.BEIZHU = this.input1
      // }else if (this.num === "2") {
      //   data.BEIZHU = this.input2
      // } else {
      //   data.BEIZHU = this.input3
      // }
      if (row.BEIZHU == null) {
        _this.loading = false
      } else {
        http
          .$post("../asset-service/PanDianManageV2/pandianDetailSaveOrUpdateBeizhu", data)
          .then(function (resq) {
            // _this.loading = false
            if (_this.num == "1") {
              _this.wpandiancz()
              _this.genderbaifen();
            } else if (_this.num == "2") {
              _this.pandancz()
              _this.initYpd();
            } else {
              _this.pankuicz()
              _this.initpk();
            }
            // _this.$notify({
            //   title: "成功",
            //   message: "写入成功",
            //   type: "success",
            //   duration: 2000
            // });
          });
      }
    },
    submitWeiPanDian() {
      // console.log("提交的未盘点数据为", this.subSelectData);
      if (
        this.ziChanBianDong_main.PANDIANTASKID == undefined ||
        this.ziChanBianDong_main.PANDIANTASKID == null ||
        this.ziChanBianDong_main.PANDIANTASKID == ""
      ) {
        _this.$notify({
          title: "提示",
          message: "请选择盘点任务",
          type: "warning",
          duration: 2000,
        });
      }
      let cardCount = this.cardCount
      this.qbpancun = '1'
      this.$confirm(`此操作将把${cardCount}条未盘点变成盘存, 是否继续?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        closeOnClickModal: false,
        type: 'warning'
      }).then(() => {
        let _this = this;
        _this.dialogTableVisible = false;
        _this.ziChanBianDong_main.PANDIANJGID = "1";
        _this.ziChanBianDong_main.startIndex = '1'
        _this.ziChanBianDong_main.endIndex = _this.cardCount
        _this.ziChanBianDong_main.endIndexPK = _this.tableTotalpk
        _this.ziChanBianDong_main.endIndexYPD = _this.tableTotal
        _this.loading = true;
        http
          .$post(
            "../asset-service/PanDianManageV2/submitAllPandian",
            this.ziChanBianDong_main,
            { timeout: 10000 * 60 * 7 }
          )
          .then(function (resq) {
            // console.log("提交未盘点的结果为：", resq);
            if (resq.info.returnMessage != '成功') {
              _this.$notify.error({
                title: '错误',
                message: resq.info.returnMessage || '错误',
                duration: 2000
              });
              _this.loading = false;
              return
            }
            _this.$notify({
              title: "成功️",
              message: "保存成功",
              type: "success",
              duration: 2000,
            });
            // _this.quanbuchongzhi()
            _this.qbpancun = '0'
            _this.initPanDianState();
            _this.ziChanBianDong_main.pandianExportState = 0
            _this.ziChanBianDong_main.endIndex = _this.cardCount
            _this.ziChanBianDong_main.endIndexPK = _this.tableTotalpk
            _this.ziChanBianDong_main.endIndexYPD = _this.tableTotal
            _this.ziChanBianDong_main.startIndex = _this.defaultPage.curPage;
            // _this.ziChanBianDong_main.endIndex = _this.defaultPage.pageSize;
            if (_this.PER || '') {
              _this.ziChanBianDong_main.PER = _this.PER;
            }
            if (_this.BM || '') {
              _this.ziChanBianDong_main.BM = _this.BM;
            }
            if (_this.ispersonal2 == "1") {
              _this.ziChanBianDong_main.permission = "GR";
            } else {
              _this.ziChanBianDong_main.permission = "BM";
            }
            // console.log("_this.ziChanBianDong_main", _this.ziChanBianDong_main);
            _this.loading = false;
            _this.genderbaifen()
            _this.quanbuchongzhi()
            // http.$post("../asset-service/PanDianManageV2/listWeiPandianList", _this.ziChanBianDong_main, { timeout: 10000 * 60 * 20 }).then(function (resq) {
            //   _this.loading = false;
            //   if (resq.data) {
            //     _this.subTableData = resq.data.rows;
            //     _this.defaultPage.total = parseInt(resq.data.total);
            //     _this.cardCount = _this.defaultPage.total;
            //     _this.activeNames = "1"
            //     _this.quanbuchongzhi()
            //   }
            // }).catch(() => {
            //   _this.loading = false;
            //   _this.$notify({
            //     title: "失败",
            //     message: "请求超时",
            //     type: "warning",
            //     duration: 2000,
            //   });
            // });
          });
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消盘存'
        });
      });
      // console.log("获得当前选中的tabs", this.activeNames);
    },
    weiPan(index, type, row) {
      for (var i = 0; i < this.subSelectData.length; i++) {
        this.subSelectData[i].PANDIANJGID = type;
      }
      let _this = this;
      _this.dialogTableVisible = false;
      this.ziChanBianDong_main.PANDIANJGID = type;
      if (_this.PER || '') {
        _this.ziChanBianDong_main.PER = _this.PER;
      }
      if (_this.BM || '') {
        _this.ziChanBianDong_main.BM = _this.BM;
      }
      _this.loading = true;
      if (type == "0" && row.BEIZHU == null || type == "0" && row.BEIZHU == "") {
        this.$notify({
          title: '警告',
          message: '请填写盘亏备注',
          type: 'warning',
          duration: 3000
        });
        _this.loading = false;
      } else {
        http
          .$post(
            "../asset-service/PanDianManageV2/savePandian",
            {
              headobj: this.ziChanBianDong_main,
              bodyobj: this.subSelectData,
            },
            { timeout: 10000 * 60 * 7 }
          )
          .then(function (resq) {
            if (resq.info.returnCode === '0001') {
              if (type == "1") {
                _this.$notify({
                  title: "成功️",
                  dangerouslyUseHTMLString: true,
                  message: "盘存成功",
                  type: "success",
                  duration: 2000,
                });
                // _this.activeNames = "1"   
              } else {
                _this.$notify({
                  title: "成功️",
                  dangerouslyUseHTMLStrning: true,
                  message: "盘亏成功",
                  type: "success",
                  duration: 2000,
                });
                // _this.activeNames = "0"   
              }
            } else {
              // _this.loading = false;
              _this.$notify({
                title: '错误',
                message: resq.info.returnMessage,
                type: 'warning'
              });
            }
            // console.log("提交未盘点的结果为：", resq);
            // _this.initPanDianState();
            // _this.genderbaifen();  
            _this.ziChanBianDong_main.startIndex = _this.defaultPage.curPage;
            _this.ziChanBianDong_main.endIndex = _this.defaultPage.pageSize;
            if (_this.PER) {
              _this.ziChanBianDong_main.PER = _this.PER;
            }
            if (_this.BM || '') {
              _this.ziChanBianDong_main.BM = _this.BM;
            }
            if (_this.ispersonal2 == "1") {
              _this.ziChanBianDong_main.permission = "GR";
            } else {
              _this.ziChanBianDong_main.permission = "BM";
            }
            http
              .$post(
                "../asset-service/PanDianManageV2/listWeiPandianList",
                _this.ziChanBianDong_main,
                { timeout: 10000 * 60 * 20 }
              )
              .then(function (resq) {
                // _this.loading = false;
                if (resq.data) {
                  _this.subTableData = resq.data.rows;
                  _this.defaultPage.total = parseInt(resq.data.total);
                  _this.cardCount = _this.defaultPage.total;
                }
                if (type == "0") {
                  _this.pankuicz()
                  _this.initpk();
                } else {
                  _this.pandancz()
                  _this.initYpd();
                }
                _this.wpandiancz()
                _this.genderbaifen();
                // console.log(resq);
              });
          });
      }
    },
    submitWC() {
      if (
        this.ziChanBianDong_main.PANDIANTASKID == undefined ||
        this.ziChanBianDong_main.PANDIANTASKID == null ||
        this.ziChanBianDong_main.PANDIANTASKID == ""
      ) {
        _this.$notify({
          title: "提示",
          message: "请选择盘点任务",
          type: "warning",
          duration: 2000,
        });
      }
      //  PANDIANTASKID: "",
      //   PANDIANTASKNAME: "",
      //   ziChanBH: "",
      //   SHIYONGRID: [],
      //   SHIYONG_GLBMID: [],
      //   price_t: "",
      //   price_e: "",
      //   // PANDIANJGID:"",
      //   ziChanMC: "",
      //   QUDERQ: "",
      //   QUDERQ_f: "",
      //   QUDeRQ_h: "",
      //   startIndex:"",
      //   endIndex:"",
      //   permission:""
      if (this.ziChanBianDong_main.ziChanBH !== "" || this.ziChanBianDong_main.caiZhengBH !== "" ||
        this.ziChanBianDong_main.SHIYONGRID && this.ziChanBianDong_main.SHIYONGRID.length != 0 ||
        this.ziChanBianDong_main.SHIYONG_GLBMID && this.ziChanBianDong_main.SHIYONG_GLBMID.length != 0 ||
        this.ziChanBianDong_main.price_t && this.ziChanBianDong_main.price_t !== "" ||
        this.ziChanBianDong_main.price_e && this.ziChanBianDong_main.price_e !== "" ||
        this.ziChanBianDong_main.ziChanMC !== "" ||
        this.ziChanBianDong_main.QUDERQ && this.ziChanBianDong_main.QUDERQ !== "" ||
        this.ziChanBianDong_main.QUDERQ_f && this.ziChanBianDong_main.QUDERQ_f !== "" ||
        this.ziChanBianDong_main.QUDeRQ_h && this.ziChanBianDong_main.QUDeRQ_h !== "") {
        this.$message({
          message: '筛选状态下，不可完成盘点',
          type: 'warning'
        });
      } else {
        this.wansuccesspd = "1"
        this.ziChanBianDong_main.endIndex = this.cardCount
        this.ziChanBianDong_main.endIndexPK = this.tableTotalpk
        this.ziChanBianDong_main.endIndexYPD = this.tableTotal
        // console.log('this.ziChanBianDong_main',this.ziChanBianDong_main);
        this.$confirm(
          '<strong style="text-align: center"><strong>已盘<i style="color: red">' +
          this.tableTotal +
          "</i> </strong>&nbsp;" +
          '<strong>盘亏<i style="color: red">' +
          this.tableTotalpk +
          "</i> </strong>&nbsp;" +
          '<strong>未盘<i style="color: red">' +
          this.cardCount +
          "</i> </strong></strong>&nbsp;" +
          '<p style="text-align: left"><strong><i style="color: red;text-align: center">未盘点将不做任何处理</i> </strong></p>',
          "盘点信息确认",
          {
            cancelButtonClass: "confirm-btn-custom-cancel",
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            dangerouslyUseHTMLString: true,
            closeOnClickModal: false,
            type: "warning",
          }
        )
          .then(() => {
            let _this = this;
            _this.loading = true;
            http
              .$post(
                "../asset-service/PanDianManageV2/submitPandian",
                this.ziChanBianDong_main,
                {
                  timeout: 10000 * 60 * 20,
                }
              )
              .then(function (resq) {
                // console.log(resq);
                _this.$notify({
                  title: "成功",
                  message: resq.info.returnMessage,
                  type: "success",
                  duration: 2000,
                });
                setTimeout(() => {
                  if (_this.xzpandian == '1') {
                    _this.$router.go(-1)
                  } else if (_this.xzpandian == '2') {
                    _this.$router.push({
                      path: 'pandiantask-new',
                      query: {
                        type: '3'
                      }
                    })
                  }
                }, 2000)
                _this.wansuccesspd = "0"
                _this.quanbuchongzhi()
                _this.initPanDianState();
                _this.ziChanBianDong_main.startIndex = _this.defaultPage.curPage;
                _this.ziChanBianDong_main.endIndex = _this.defaultPage.pageSize;
                if (_this.PER || '') {
                  _this.ziChanBianDong_main.PER = _this.PER;
                }
                if (_this.BM || '') {
                  _this.ziChanBianDong_main.BM = _this.BM;
                }
                if (_this.ispersonal2 == "1") {
                  _this.ziChanBianDong_main.permission = "GR";
                } else {
                  _this.ziChanBianDong_main.permission = "BM";
                }
                http
                  .$post(
                    "../asset-service/PanDianManageV2/listWeiPandianList",
                    _this.ziChanBianDong_main,
                    { timeout: 10000 * 60 * 20 }
                  )
                  .then(function (resq) {
                    _this.loading = false;
                    if (resq.data) {
                      _this.subTableData = resq.data.rows;
                      // console.log('_this.subTableData>>>>>>>>>>>>>>>', _this.subTableData);
                      _this.defaultPage.total = parseInt(resq.data.total);
                      // _this.dialogTableVisible = true;
                      _this.cardCount = _this.defaultPage.total;
                    }
                  });
              });
          })
          .catch(() => {
            this.$message({
              type: "info",
              message: "已取消",
            });
          });
      }
      //
      // this.$alert('<p style="text-align: center"><strong>已盘<i style="color: red">'+this.tableTotal+'</i> </strong>&nbsp;'+
      // '<strong>盘亏<i style="color: red">'+this.tableTotalpk+'</i> </strong>&nbsp;'+
      // '<strong>未盘<i style="color: red">'+this.cardCount+'</i> </strong></p>&nbsp;'+
      // '<p style="text-align: center"><strong><i style="color: red;text-align: center">未盘点将自动算为盘亏</i> </strong></p>'
      //   , '盘点信息确认', {
      //   dangerouslyUseHTMLString: true
      // });
    },
    initYpd() {
      let _this = this;
      //设置已盘排序规则
      this.ziChanBianDong_main.order = _this.getOrderBySettingData(this.settingDatas);

      this.ziChanBianDong_main.PANDIANTASKID = this.receiveData.RECID;
      this.ziChanBianDong_main.PANDIANTASKNAME = JSON.parse(sessionStorage.getItem("Task")).PANDIANTASKNAME || '';
      // this.ziChanBianDong_main.BM = JSON.parse(sessionStorage.getItem("Task")).BM;
      // this.ziChanBianDong_main.PER = JSON.parse(sessionStorage.getItem("Task")).PER;
      if (_this.PER || '') {
        _this.ziChanBianDong_main.PER = _this.PER;
      }
      if (_this.BM || '') {
        _this.ziChanBianDong_main.BM = _this.BM;
      }
      if (this.daochuValue != "1") {
        this.ziChanBianDong_main.startIndexYPD = this.currentPage;
        this.ziChanBianDong_main.endIndexYPD = this.pageSize;
      }
      if (this.ispersonal2 == "1") {
        this.ziChanBianDong_main.permission = "GR";
      } else {
        this.ziChanBianDong_main.permission = "BM";
      }
      http.$post("../asset-service/PanDianManageV2/queryPandian", this.ziChanBianDong_main, {
          timeout: 10000 * 60 * 20,
        })
        .then(function (resq) {
          _this.loading = false
          // console.log(resq);
          if (resq.data) {
            _this.tabledatas = resq.data.rows;
            sessionStorage.setItem("BEIZHU", JSON.stringify(_this.tabledatas))
            _this.tableTotal = parseInt(resq.data.total);
            _this.toggleSelection()
          }
        });
    },
    deletePDPK() {
      if (this.selectYPDdelPK.length == 0) {
        this.$notify({
          title: '警告',
          message: '请选择卡片',
          type: 'warning'
        });
        return
      }
      this.loading = true
      this.$confirm("确认撤销吗？, 是否继续?", "提示", {
        cancelButtonClass: "confirm-btn-custom-cancel",
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        closeOnClickModal: false
      })
        .then(() => {
          let _this = this;
          http
            .$post("../asset-service/PanDianManageV2/backtoPandian", { delPiandianArr: this.selectYPDdelPK }, {
              timeout: 10000 * 60 * 20,
            })
            .then(function (resq) {
              // console.log('resq------',resq);
              if (resq.info.returnMessage == '成功') {
                _this.$message({
                  type: "success",
                  message: "撤销成功!",
                });
              } else {
                this.$notify.error({
                  title: '错误',
                  message: resq.info.returnMessage
                });
                return
              }
              _this.quanbuchongzhi()
            });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消撤销",
          });
          this.loading = false
        });
    },
    deletePD() {
      // console.log('this.selectYPDdel', this.selectYPDdel);
      // console.log('this.selectYPDdelPK', this.selectYPDdelPK);
      if (this.selectYPDdel.length == 0) {
        this.$notify({
          title: '警告',
          message: '请选择卡片',
          type: 'warning'
        });
        return
      }
      this.loading = true
      // var delPiandianArr = []
      // delPiandianArr.push(this.selectYPDdel)
      this.$confirm("确认撤销吗？, 是否继续?", "提示", {
        cancelButtonClass: "confirm-btn-custom-cancel",
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        closeOnClickModal: false
      })
        .then(() => {
          let _this = this;
          http
            .$post("../asset-service/PanDianManageV2/backtoPandian", { delPiandianArr: this.selectYPDdel }, {
              timeout: 10000 * 60 * 20,
            })
            .then(function (resq) {
              if (resq.info.returnMessage == '成功') {
                _this.$message({
                  type: "success",
                  message: "撤销成功!",
                });
              } else {
                this.$notify.error({
                  title: '错误',
                  message: resq.info.returnMessage
                });
                return
              }
              _this.quanbuchongzhi()
            });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消撤销",
          });
          this.loading = false
        });
    },
    selectYPD(selection2, row) {
      this.selectYPDdel = selection2
      this.listpush2 = selection2
    },
    allselectYPD(selection2) {
      this.selectYPDdel = selection2
      this.listpush2 = selection2
    },
    selectYPDPK(selection1, row) {
      this.selectYPDdelPK = selection1
      this.listpush3 = selection1
    },
    allselectYPDPK(selection1) {
      this.selectYPDdelPK = selection1
      this.listpush3 = selection1
    },
    deletePandData(index, row, type) {
      var delPiandianArr = []
      delPiandianArr.push(row)
      this.loading = true
      this.$confirm("确认撤销吗？, 是否继续?", "提示", {
        cancelButtonClass: "confirm-btn-custom-cancel",
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        closeOnClickModal: false
      })
        .then(() => {
          let _this = this;
          // if (type == "1") {
          //   _this.pankui(index, row,"2")  
          // }else{
          //   _this.pankui(index, row,"3") 
          // }
          http
            .$post("../asset-service/PanDianManageV2/backtoPandian", { delPiandianArr: delPiandianArr }, {
              timeout: 10000 * 60 * 20,
            })
            .then(function (resq) {
              // _this.loading = false
              if (resq.info.returnMessage == '成功') {
                _this.$message({
                  type: "success",
                  message: "撤销成功!",
                });
              } else {
                this.$notify.error({
                  title: '错误',
                  message: resq.info.returnMessage
                });
                return
              }
              _this.ziChanBianDong_main.startIndex = _this.defaultPage.curPage;
              _this.ziChanBianDong_main.endIndex = _this.defaultPage.pageSize;
              if (_this.PER || '') {
                _this.ziChanBianDong_main.PER = _this.PER;
              }
              if (_this.BM || '') {
                _this.ziChanBianDong_main.BM = _this.BM;
              }
              _this.selectionChecked = []
              if (_this.ispersonal2 == "1") {
                _this.ziChanBianDong_main.permission = "GR";
              } else {
                _this.ziChanBianDong_main.permission = "BM";
              }
              http
                .$post(
                  "../asset-service/PanDianManageV2/listWeiPandianList",
                  _this.ziChanBianDong_main,
                  { timeout: 10000 * 60 * 20 }
                )
                .then(function (resq) {
                  // _this.loading = false;
                  // console.log(resq);
                  if (resq.data) {
                    _this.subTableData = resq.data.rows;
                    _this.defaultPage.total = parseInt(resq.data.total);
                    _this.cardCount = _this.defaultPage.total;
                  }
                  if (type == '2') {
                    _this.pankuicz()
                    _this.initpk();
                  } else {
                    _this.pandancz()
                    _this.initYpd();
                  }
                  _this.wpandiancz()
                  _this.genderbaifen();
                });
            });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消撤销",
          });
          this.loading = false
        });
    },
    initpk() {
      if (this.PER || '') {
        this.ziChanBianDong_main.PER = this.PER;
        this.ziChanBianDong_main.PANDIANTASKNAME = JSON.parse(sessionStorage.getItem("Task")).NAME;
        this.ziChanBianDong_main.PANDIANTASKID = JSON.parse(sessionStorage.getItem("Task")).PANDIANTASKID
      }
      if (this.daochuValue != "1") {
        this.ziChanBianDong_main.startIndexPK = this.currentPagepk;
        this.ziChanBianDong_main.endIndexPK = this.pageSizepk;
      }
      if (this.ispersonal2 == "1") {
        this.ziChanBianDong_main.permission = "GR";
      } else {
        this.ziChanBianDong_main.permission = "BM";
      }
      this.ziChanBianDong_main.PANDIANTASKID = this.receiveData.RECID;
      // this.ziChanBianDong_main.BM = JSON.parse(sessionStorage.getItem("Task")).BM;
      // this.ziChanBianDong_main.PER = JSON.parse(sessionStorage.getItem("Task")).GR;
      this.ziChanBianDong_main.PANDIANTASKNAME = JSON.parse(sessionStorage.getItem("Task")).PANDIANTASKNAME;
      let _this = this;
      http
        .$post("../asset-service/PanDianManageV2/queryPanKui", this.ziChanBianDong_main, {
          timeout: 10000 * 60 * 20,
        })
        .then(function (resq) {
          _this.loading = false
          // console.log(resq);
          if (resq.data) {
            _this.tabledataspk = resq.data.rows;
            sessionStorage.setItem("BEIZHU", JSON.stringify(_this.tabledataspk))
            _this.tableTotalpk = parseInt(resq.data.total);
            _this.toggleSelection()
          }
        });
    },
    initTableCardSub() {
      let _this = this;
      _this.loading = true
      this.ziChanBianDong_main.PANDIANTASKID = this.receiveData.RECID;
      this.ziChanBianDong_main.PANDIANTASKNAME = JSON.parse(sessionStorage.getItem("Task")).PANDIANTASKNAME;
      // this.ziChanBianDong_main.BM = JSON.parse(sessionStorage.getItem("Task")).BM;
      // this.ziChanBianDong_main.PER = JSON.parse(sessionStorage.getItem("Task")).PER;
      this.ziChanBianDong_main.startIndex = this.defaultPage.curPage;
      this.ziChanBianDong_main.endIndex = this.defaultPage.pageSize;
      if (this.PER || '') {
        this.ziChanBianDong_main.PER = this.PER;
        this.ziChanBianDong_main.PANDIANTASKNAME = JSON.parse(sessionStorage.getItem("Task")).NAME;
        this.ziChanBianDong_main.PANDIANTASKID = JSON.parse(sessionStorage.getItem("Task")).PANDIANTASKID
      }
      if (this.ispersonal2 == "1") {
        this.ziChanBianDong_main.permission = "GR";
      } else {
        this.ziChanBianDong_main.permission = "BM";
      }
      http
        .$post("../asset-service/PanDianManageV2/listWeiPandianList", this.ziChanBianDong_main, {
          timeout: 10000 * 60 * 20,
        })
        .then(function (resq) {
          _this.loading = false
          if (resq.data) {
            _this.subTableData = resq.data.rows;
            _this.defaultPage.total = parseInt(resq.data.total);
            _this.cardCount = _this.defaultPage.total;
          }
          _this.dialogTableVisible = true;
        });
    },
    formChildEvent: function () {
      let _this = this;
      _this.loading = true
      this.ziChanBianDong_main.startIndex = this.defaultPage.curPage;
      this.ziChanBianDong_main.endIndex = this.defaultPage.pageSize;
      this.ziChanBianDong_main.filterobj = _this.filterValue;
      if (_this.PER || '') {
        _this.ziChanBianDong_main.PER = _this.PER;
      }
      if (_this.BM || '') {
        _this.ziChanBianDong_main.BM = _this.BM;
      }
      if (this.ispersonal2 == "1") {
        this.ziChanBianDong_main.permission = "GR";
      } else {
        this.ziChanBianDong_main.permission = "BM";
      }
      http
        .$post("../asset-service/PanDianManageV2/listWeiPandianList", this.ziChanBianDong_main, {
          timeout: 10000 * 60 * 20,
        })
        .then(function (resq) {
          // console.log(resq);
          _this.loading = false
          if (resq.data) {
            _this.subTableData = resq.data.rows;
            _this.defaultPage.total = parseInt(resq.data.total);
            _this.cardCount = _this.defaultPage.total;
          }
          _this.dialogTableVisible = true;
        });
    },
    resetfilter: function () {
      let _this = this;
      _this.filterValue = {};
      this.ziChanBianDong_main.filterobj = {};
    },
    // tableselect(data) {
    // this.subSelectData = data;
    // console.log("选中的未盘点数据", data);
    // },
    // inittable() {
    //   let _this = this;
    //   this.ziChanBianDong_main.startIndex = this.currentPage;
    //   this.ziChanBianDong_main.endIndex = this.pageSize;
    //   http.$post("../asset-service/PanDianManageV2/queryPandian",
    //     this.ziChanBianDong_main
    //   ).then(function (resq) {
    //     _this.tabledatas = resq.rows;
    //     _this.tableTotal = parseInt(resq.total);
    //     // _this.tabledataspk=0;
    //     //   _this.tableTotalpk=0
    //   });
    // },
    queryselect() {
      // this.initTableCardSub()
      this.quanbuchongzhi()
      // if (this.tabledatas.length !== 0) {
      //   this.activeNames = "1"
      // } else if (this.tabledataspk.length !== 0) {
      //   this.activeNames = "0"
      // } else if (this.subTableData.length !== 0) {
      //   this.activeNames = "-1"
      // }
      // if (this.tabledatas.length !== 0 && this.tabledataspk.length !== 0 || this.tabledatas.length !== 0 && this.subTableData.length !== 0 || this.tabledatas.length !== 0 && this.subTableData.length !== 0 && this.tabledataspk.length !== 0) {
      //   this.activeNames = "-1"
      // }
    },
    handlePreview() { },
    handleExceed() { },
    beforeRemove() { },
    handleRemove() { },
    ziChanBianDong_dt_handleCurrentChange() {
      // this.inittable();
    },
    handleSelectionChange(val) {
      // console.info(val);
      this.multipleSelection = val;
    },
    selectChecked(selection, row) {
      this.selectionChecked = selection
      this.listpush = selection
    },
    selectCheckedall(selection) {
      this.selectionChecked = selection
      this.listpush = selection
    },
    handleSizeChangewpd(val) {
      this.loading = true
      this.defaultPage.pageSize = val;
      this.pageSizewpd = val;
      this.initTableCardSub();
    },
    handleSizeChange(val) {
      this.loading = true
      this.pageSize = val;
      this.initYpd();
      // console.log(`每页 ${val} 条`);
    },
    handleSizeChangepk(val) {
      this.loading = true
      this.pageSizepk = val;
      this.initpk();

      // console.log(`每页 ${val} 条`);
    },
    sizeChangeSub(val) {
      this.defaultPage.pageSize = val;
      this.initTableCardSub();
      // console.log(`字表每页 ${val} 条`);
    },
    handleCurrentChangePage(val) {
      this.loading = true
      this.currentPage = val;
      this.initYpd();
      // console.log(`当前页: ${val}`);
    },
    handleCurrentChangePagepk(val) {
      this.loading = true
      this.currentPagepk = val;
      this.initpk();
      // console.log(`当前页: ${val}`);
    },
    currentChangeSub(val) {
      this.currentPagewpd = val
      this.loading = true
      this.defaultPage.curPage = val;
      this.initTableCardSub();
      // console.log(`字表当前页: ${val}`);
    },
    sum(row, column, cellValue, index) {
      return cellValue
    },
    async syrFormatter(row, column, cellValue, index) {
      // console.log(this.$FORMATTER_ASSETCLASS instanceof Function,'this.$FORMATTER_ASSETCLASS instanceof Function');
      if (this.$FORMATTER_ASSETCLASS instanceof Function) {
        // console.log(this.$FORMATTER_PERSONNEL(row, "", cellValue),'this.$FORMATTER_PERSONNEL(row, "", cellValue)');
        return await this.$FORMATTER_PERSONNEL(row, "", cellValue);
      } else {
        return cellValue
      }
    },
    //存放地点
    // cfddFormatter(row, column, cellValue, index) {
    //   //return this.$FORMATTER_DEPOSITARY(row, "", cellValue);
    //   return cellValue
    // },
    async cfddFormatter(row, column, cellValue, index) {
      // console.log(row,'row');
      // if(this.flag){
      // console.log(this.flag,'this.flag');
      if (this.$FORMATTER_ASSETCLASS instanceof Function) {
        return await this.$FORMATTER_DEPOSITARY(row, "", cellValue);
      } else {
        return cellValue
      }
      // }else{
      //   return cellValue
      // }

      // return cellValue
    },
    sybmFormatter(row, column, cellValue, index) {
      if (this.$FORMATTER_ASSETCLASS instanceof Function) {
        return this.$FORMATTER_DEPARTMENT(row, "", cellValue);
      } else {
        return cellValue
      }
    },
    moneyFormatter(row, column, cellValue, index) {
      return this.$MONEYFORMATTER(cellValue, 2, ".", ",");
    },
    zcflFormatter(row, column, cellValue, index) {
      if (this.$FORMATTER_ASSETCLASS instanceof Function) {
        return this.$FORMATTER_ASSETCLASS(row, "", cellValue);
      } else {
        return cellValue
      }
    },
    tempFamtter(row, column, cellValue, index) {
      return util.formatDay(cellValue);
    },
    // stateFormatter(row, column, cellValue, index) {
    //   if (cellValue == 1) {
    //     return "未完成";
    //   } else if (cellValue == 2) {
    //     return "完成";
    //   }
    // },
    // pandianfxFormatter(row, column, cellValue, index) {
    //   return this.$STATEFFSORMATTER(row, column, cellValue, index);
    // },
    // personFormatter(row, column, cellValue, index) {
    //   // return cellValue;

    //   if (cellValue != null) {
    //     return this.$FORMATTER_PERSONNEL(row, "", cellValue);
    //   } else {
    //     return "全部人员";
    //   }
    // },
    // dateFormatter(row, column, cellValue, index) {
    //   return this.$FORMATTER_DATETEMP(row, column, cellValue);
    // },
    tableHeaderColor({ row, column, rowIndex, columnIndex }) {
      if (rowIndex == 0) {
        return "background:#eceffd; color: #233240;";
      } else {
        return "";
      }
    },
    BFpandian(type) {
      for (var i = 0; i < this.selectionChecked.length; i++) {
        this.selectionChecked[i].PANDIANJGID = type;
      }
      let _this = this;
      _this.dialogTableVisible = false;
      this.ziChanBianDong_main.PANDIANJGID = type;
      this.loading = true;
      if (this.selectionChecked.length == 0) {
        this.$notify({ title: '警告', message: '请选择卡片', type: 'warning' });
        this.loading = false
      } else {
        // console.log("this.selectionChecked", this.selectionChecked);
        var i = 0, a = 0, b = 0
        for (let index = 0; index < this.selectionChecked.length; index++) {
          if (this.selectionChecked[index].BEIZHU == null || this.selectionChecked[index].BEIZHU == '') {
            i++
          } else {
            a = 0
          }
        }
        if (i == 0 && a == 0 || type == "1") {
          http.$post("../asset-service/PanDianManageV2/savePandian", { headobj: this.ziChanBianDong_main, bodyobj: this.selectionChecked, },
            { timeout: 10000 * 60 * 7 }).then(function (resq) {
              // console.log("提交未盘点的结果为：", resq);
              _this.$notify({ title: "成功️", message: "保存成功", type: "success", duration: 2000, });
              // _this.initPanDianState();
              // _this.genderbaifen();
              _this.ziChanBianDong_main.startIndex = _this.defaultPage.curPage;
              _this.ziChanBianDong_main.endIndex = _this.defaultPage.pageSize;
              if (_this.PER || '') {
                _this.ziChanBianDong_main.PER = _this.PER;
              }
              if (_this.BM || '') {
                _this.ziChanBianDong_main.BM = _this.BM;
              }
              _this.selectionChecked = []
              if (_this.ispersonal2 == "1") {
                _this.ziChanBianDong_main.permission = "GR";
              } else {
                _this.ziChanBianDong_main.permission = "BM";
              }
              http.$post("../asset-service/PanDianManageV2/listWeiPandianList", _this.ziChanBianDong_main, { timeout: 10000 * 60 * 20 }).then(function (resq) {
                // _this.loading = false;
                // console.log(resq);
                if (resq.data) {
                  _this.subTableData = resq.data.rows;
                  _this.defaultPage.total = parseInt(resq.data.total);
                  _this.cardCount = _this.defaultPage.total;
                }
                if (type == '0') {
                  _this.pankuicz()
                  _this.initpk();
                } else {
                  _this.pandancz()
                  _this.initYpd();
                }
                _this.wpandiancz()
                _this.genderbaifen();
              });
            });
        } else {
          this.loading = false;
          this.$notify.info({ title: '消息', message: '有未写备注，请填写备注' });
        }
      }
    }
  },
  destroyed() {
    this.ziChanBianDong_main.PANDIANTASKID = "",
      this.ziChanBianDong_main.PANDIANTASKNAME = "",
      this.ziChanBianDong_main.ziChanBH = "",
      this.ziChanBianDong_main.caiZhengBH = "",
      this.ziChanBianDong_main.SHIYONGRID = [],
      this.ziChanBianDong_main.SHIYONG_GLBMID = [],
      this.ziChanBianDong_main.price_t = "",
      this.ziChanBianDong_main.price_e = "",
      this.ziChanBianDong_main.ziChanMC = ""
    this.ziChanBianDong_main.QUDERQ = "",
      this.ziChanBianDong_main.QUDERQ_f = "",
      this.ziChanBianDong_main.QUDeRQ_h = "",
      this.ziChanBianDong_main.startIndex = "",
      this.ziChanBianDong_main.endIndex = "",
      this.ziChanBianDong_main.permission = ""
  },
  updated() {
    this.$nextTick(() => {
      this.$refs.ziChanBianDong_dt_table1.doLayout()
      this.$refs.ziChanBianDong_dt_table2.doLayout()
      this.$refs.ziChanBianDong_dt_table3.doLayout()
    })
  },
};
</script>
<style lang="scss" scope>
// .el-input .el-input__inner{
//   height: 20px;
// }

// 样式修改
.el-pagination.zstars-pagination {
  // text-align: right;
  // padding-top: 9px;
  // padding-bottom: 0px;
  // margin-bottom: 4px;
  width: 100%;
  background: #fff;
  padding-bottom: 0px;
  // position: fixed;
}
</style>
<style lang="scss">
.zstars-table-config {
  background: #fff;
}

.el-tab-pane.card-tab {
  display: flex;
  flex-wrap: wrap;
  widows: 100%;
}

.pandianstyle.el-table .el-table__body-wrapper {
  height: 425px !important;
}

.el-tab-pane.card-tab .card-item {
  width: 25%;
}

.el-tab-pane.card-tab .card-item .box-card {
  width: calc(100% - 10px);
  margin-bottom: 10px;
}

.el-tab-pane.card-tab .el-card__header {
  padding: 10px 10px 0;
}

.el-tab-pane.card-tab .el-card__header .card-header {
  width: 100%;
  font-size: 12px;
  font-weight: 500;
  /* line-height: 12px;; */
  display: inline-flex;
  justify-content: space-between;
}

.el-tab-pane.card-tab .el-card__header .card-header .el-button {
  padding: 0;
  border: 0;
}

.el-tab-pane.card-tab .el-card__body {
  padding: 10px;
  width: calc(100% - 20px);
  display: flex;
}

.el-tab-pane.card-tab .el-card__body .card-profiles {
  /* flex: 1; */
  padding: 15px 20px;
  background: lightgreen;
  margin-right: 10px;
}

.el-tab-pane.card-tab .el-card__body .card-title {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.el-tab-pane.card-tab .el-card__body .card-title p {
  font-size: 12px;
  font-weight: 500;
}

.el-tab-pane.card-tab .el-card__body .card-title .title {
  font-size: 16px;
}

.progress {
  display: flex;
  padding: 0 15px;
  background-color: #fff;

  p {
    width: 33.3%;
    margin: 10px 60px;
    font-size: 14px;

    .el-progress {
      margin-top: 10px;
      cursor: pointer;

      &:hover {
        opacity: 0.8;
      }
    }

    &:hover {
      border-color: #eeeeee;
    }
  }
}

.tasking {
  height: 200px;
  position: absolute;
  top: 0;
  z-index: 1001;
  left: 0;
}

/* .el-tab-pane.card-tab .el-card__header */
.el-table .warning-row {
  background: aqua;
}

.el-table {
  overflow: visible !important;
}

.pandiantablestyle {
  // height: 82vh !important;
  // overflow-y: scroll;
  overflow-x: hidden;
}

.pandiantablestyle .el-tabs__content {
  overflow-y: scroll;
  overflow-x: hidden;
}

.panidanfenyestyle {
  margin-top: 40px;
}

.content-wrapper .zstars-tabs-config .el-tabs__header {
  padding-left: 0;
}

.zstars-tabs-config {
  padding-left: 0;
}

.zstars-allPandian {
  top: 0 !important;
  right: 0 !important;
}

.el-tabs__content {
  position: static;
}

.zstars-info {
  position: relative;
}

.zstars-table {
  .el-input__inner {
    height: 26px;
  }
}

.zstars-wrapper-btns-s {
  height: 44px;
  width: auto;
  position: absolute;
  z-index: 10;
  top: 5px;
  right: 30px;
}

.zstars-column-btn.el-button {
  line-height: 24px;
}

// .content-wrapper .zstars-tabs-config #zstars-tabs-nesting .el-tab-pane {
//     position: static;
// }</style>