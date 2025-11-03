<template></template>

<script setup>
import { useLogto } from '@logto/vue';
import { onMounted } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const { signIn } = useLogto();

const redirectPath = route.query.redirect?.toString() || '/';
sessionStorage.setItem('loginRedirect', redirectPath);

onMounted(() => signIn(window.location.origin + '/callback'));
</script>
