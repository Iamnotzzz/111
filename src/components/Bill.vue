<template>
    <el-button type="primary" @click="() => router.push({ name: 'BillCreate' })">创建账单</el-button>
    <el-button type="primary" @click="() => router.push({ name: 'BillCheck' })">审计账单</el-button>
    <el-button type="primary" @click="() => router.push({ name: 'BillClear' })">分摊账单</el-button>
    <el-button type="primary" @click="test">test</el-button>
    <el-divider />
    <RouterView />
</template>

<script setup>
import { ElButton, ElDivider } from "element-plus";
import { useRouter } from "vue-router";
import api from "@/utils/api";
const router = useRouter();
const test = async () => {
    api.get("/test").then(response => {
        console.log(response.data);
    });
}
</script>
