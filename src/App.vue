<template>
  <el-container>
    <el-header>
      <el-menu mode="horizontal" :ellipsis="false" :default-active="activator" @select="handleSelect">
        <span class="logo" @click="router.push({name: 'Home'});">
          <el-text>Dormitory Project</el-text>
        </span>
        <el-menu-item index="bill">账单助手</el-menu-item>
        <el-menu-item index="elec">电费监测</el-menu-item>
        <el-menu-item index="task">任务管理</el-menu-item>
        <el-menu-item index="docs" style="margin-right: auto;">文档中心</el-menu-item>
        <span class="user" @click="handleUser">{{ username }}</span>
      </el-menu>
    </el-header>
    <el-main>
      <RouterView />
    </el-main>
  </el-container>
</template>

<script setup>
import {
  ElContainer, ElHeader, ElMain,
  ElMenu, ElMenuItem,
  ElText,
} from 'element-plus'
import { ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useLogto } from '@logto/vue';
import { debug } from '@/debug';
import { redirectTo } from '@/utils';

const router = useRouter();
const { isAuthenticated, getIdTokenClaims, signOut } = useLogto();
const activator = ref('0');
const username = ref('登录');

const handleSelect = (key) => {
  const menu_map = {
    'bill': {name: 'Bill'},
    'elec': {name: 'Elec'},
    'task': {name: 'Task'},
    'docs': () => redirectTo('https://docs.dormitory.lingzc.com')
  }

  activator.value = key;
  const keyop = menu_map[key];
  debug(keyop);
  if (typeof keyop === 'function') {
    keyop();
  } else {
    router.push(keyop);
  }
}

const handleUser = () => {
  if (isAuthenticated.value)  signOut(window.location.origin);
  else router.push(`/login?redirect=${window.location.pathname}`)
}

watch(isAuthenticated, async (val) => {
  if (!val) return;
  const claims = await getIdTokenClaims();
  debug(claims);
  username.value = claims.username;
});
</script>

<style lang="css" scoped>
.el-menu {
  user-select: none;
  align-items: center;
}

.logo {
  cursor: pointer;
  margin-right: 50px;
}

.logo .el-text {
  font-family: 'smileysans';
  font-size: x-large;
}

.user {
  cursor: pointer;
}
</style>