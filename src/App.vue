<script lang="ts">
import AppHeader from './components/AppHeader.vue'

export default {
  components: {
    AppHeader,
  },
}
</script>

<template>
  <AppHeader v-if="$route.path !== '/'" />
  <router-view />
</template>
