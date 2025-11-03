<template>
<el-space direction="vertical" fill>
    <template v-if="building_id != 0">
        <el-text>已经绑定房间：{{ message }} <u @click="() => {building_id = 0; load();}">重绑</u></el-text>
        <VChart 
            ref="chart"
            class="chart" 
            :option="chartOption" 
            autoresize 
            @datazoom="handleDataZoom"
        />
    </template>
    <template v-else>
        <el-text>请选择要绑定的房间</el-text>
        <el-row :gutter="10" align="middle">
            <el-col :span="3">
                <el-select
                    v-model="selected_building.area_id"
                    placeholder="校区"
                    @change="() => {selected_building.apartment_id = selected_building.floor_id = selected_building.dormitory_id = ''; load();}"
                >
                    <el-option
                        v-for="item in options.area"
                        :value="item.area_id"
                        :label="item.area_name"
                    />
                </el-select>
            </el-col>

            <el-col :span="7">
                <el-select
                    v-model="selected_building.apartment_id"
                    placeholder="楼宇"
                    @change="() => {selected_building.floor_id = selected_building.dormitory_id = ''; load();}"
                    :disabled="selected_building.area_id === ''"
                >
                    <el-option
                        v-for="item in options.apartment"
                        :value="item.apartment_id"
                        :label="item.apartment_name"
                    />
                </el-select>
            </el-col>

            <el-col :span="5">
                <el-select
                    v-model="selected_building.floor_id"
                    placeholder="楼层"
                    @change="() => {selected_building.dormitory_id = ''; load();}"
                    :disabled="selected_building.apartment_id === ''"

                >
                    <el-option
                        v-for="item in options.floor"
                        :value="item.floor_id"
                        :label="item.floor_name + '楼'"
                    />
                </el-select>
            </el-col>

            <el-col :span="5">
                <el-select
                    v-model="selected_building.dormitory_id"
                    placeholder="房间号"
                    :disabled="selected_building.floor_id === ''"
                >
                    <el-option
                        v-for="item in options.dormitory"
                        :value="item.dormitory_id"
                        :label="item.dormitory_name"
                    />
                </el-select>
            </el-col>

            <el-col :span="2">
                <el-button type="primary" @click="submit">提交</el-button>
            </el-col>
        </el-row>
    </template>
</el-space>
</template>

<script setup>
import { onBeforeUnmount, onBeforeMount, reactive, ref } from 'vue';
// Element Plus
import {
    ElSelect, ElOption,
    ElRow, ElCol,
    ElButton, ElText,
    ElSpace
} from 'element-plus';
// Vue-Echarts
import VChart from 'vue-echarts';
import { use } from 'echarts/core'
import { LineChart } from 'echarts/charts'
import {
  GridComponent,
  TooltipComponent,
  DataZoomComponent
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
// Custom Definination
import api from '@/utils/api';
import { debug, debug_obo } from '@/debug';


// echarts
const chart = ref(null);
const chartOption = ref({});
// chart data
const earliestDateTime = ref(0);
const defaultTime = 24 * 3600 * 1000;  // 1 day
const maxTime = 7 * 24 * 3600 * 1000;  // 7 days
// building bind
const building_id = ref(0);
const message = ref("");
const options = reactive({ area: {}, apartment: {}, floor: {}, dormitory: {} });
const selected_building = reactive({ area_id: '', apartment_id: '', floor_id: '', dormitory_id: '' });


const load = () => api.post("/elec/select", selected_building).then(resp => {
    const data = resp.data;
    if (data.type === "area") {
        data.data.sort((a, b) => a.area_name.localeCompare(b.area_name));
        options.area = data.data;
    } else if (data.type === "apartment") {
        data.data.sort((a, b) => a.apartment_name.localeCompare(b.apartment_name));
        options.apartment = data.data;
    } else if (data.type === "floor") {
        data.data.sort((a, b) => a.floor_name.localeCompare(b.floor_name));
        options.floor = data.data;
    } else if (data.type === "dormitory") {
        data.data.sort((a, b) => a.dormitory_name.localeCompare(b.dormitory_name));
        options.dormitory = data.data;
    }
});

const get_building_info = () => {
    api.get("/elec/info/building", {params: {building_id: building_id.value}}).then(resp => {
        const detail = resp.data;
        message.value = `${detail.area_name}, ${detail.apartment_name}, ${detail.floor_name}楼 ${detail.dormitory_name}`
    });
}

const submit = () => {
    api.post("/elec/bind", selected_building).then(resp => {
        building_id.value = resp.data;
        get_building_info();
    })
}

const handleResize = () => {
  if (chart.value) {
    chart.value.resize()
  }
}

// Get surplus

const get_surplus_data = (start, end) => {
    const toLocalISO = (date) => {
        const offset = date.getTimezoneOffset() * 60000;
        return new Date(date - offset).toISOString().slice(0, -1);
    };
    api.get("/elec/info/data", {
        params: {
            start: toLocalISO(start),
            end: toLocalISO(end)
        }
    }).then(resp => {
        earliestDateTime.value = start;

        const data = new Map();
        chart.value.getOption().series[0].data.forEach(item => data.set(item[0], item));
        resp.data.forEach(item => data.set(item[0], item));
        chart.value.setOption(
            { series: [{ data: Array.from(data.values()).sort((a, b) => b[0].localeCompare(a[0])) }] },
        );
    });
}

const get_default_surplus = () => {
    const now = new Date();
    get_surplus_data(new Date(now - defaultTime), now);
}

const handleDataZoom = (event) => {
    if (!event.batch) return

    const start = new Date(Date.now() - (100 - event.batch[0].start) * maxTime / 100);
    if (start >= earliestDateTime.value) return;

    const earlier = new Date(Math.min(start, earliestDateTime.value - defaultTime));
    debug_obo(earlier.toLocaleString(), earliestDateTime.value.toLocaleString(), '\n\n');
    get_surplus_data(earlier, earliestDateTime.value);
}

onBeforeMount(async () => {
    window.addEventListener('resize', handleResize);
    
    chartOption.value = {
        xAxis: {
            id: 0,
            type: 'time',
            scale: true,
            min: Date.now() - maxTime,
        },
        yAxis: {
            type: 'value',
            scale: true,
        },
        tooltip: {
            trigger: 'axis',
            position: ['10%', 0],
        },
        dataZoom: [
            {
                id: 'zoom',
                type: 'inside',
                xAxisIndex: 0,
                moveOnMouseWheel: false,
                startValue: Date.now() - defaultTime,
            }
        ],
        series: [{
            id: 0,
            type: 'line',
            xAxisId: 0,
            data: [],
        }],
    };

    
    api.get("/elec/info/bind").then(resp => {
        if (String(resp.data).length > 0) {
            building_id.value = resp.data;
            get_building_info();
            get_default_surplus();
        } else {
            load();
        }
    });
});

onBeforeUnmount(() => {
    window.removeEventListener('resize', handleResize);
})

use([
  GridComponent,
  TooltipComponent,
  DataZoomComponent,
  LineChart,
  CanvasRenderer
])
</script>

<style scoped>
.el-space {
    width: 100%;
}

.el-text u {
    cursor: pointer;
}

.chart {
    width: 100%;
    height: 400px;
}
</style>