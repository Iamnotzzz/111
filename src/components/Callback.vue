<template></template>

<script setup>
import { useRouter } from 'vue-router';
import { useHandleSignInCallback } from '@logto/vue';

const router = useRouter();

useHandleSignInCallback(async () => {
    const redirectPath = sessionStorage.getItem('loginRedirect');
    sessionStorage.removeItem('loginRedirect');
    router.push(redirectPath);
})
</script>