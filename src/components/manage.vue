<script lang="ts">
import {
  clearToken,
  dismissUser,
  getBookings,
  getPrices,
  getUsers,
  isAuthenticated,
  updatePrice,
  type BookingListItem,
  type ManagerUser,
  type PriceItem,
} from '../api/hotel'

export default {
  data() {
    return {
      bookings: [] as BookingListItem[],
      users: [] as ManagerUser[],
      prices: [] as PriceItem[],
      canManageBookings: false,
      canManageUsers: false,
      canManagePrices: false,
      loading: false,
      error: '',
      successMessage: '',
    }
  },
  mounted() {
    if (!isAuthenticated()) {
      this.$router.push('/login')
      return
    }
    this.loadData()
  },
  methods: {
    async loadData() {
      this.loading = true
      this.error = ''
      this.canManageBookings = false
      this.canManageUsers = false
      this.canManagePrices = false

      const [bookingsRes, usersRes, pricesRes] = await Promise.allSettled([
        getBookings(),
        getUsers(),
        getPrices(),
      ])

      const statuses: number[] = []

      if (bookingsRes.status === 'fulfilled') {
        this.bookings = bookingsRes.value
        this.canManageBookings = true
      } else {
        statuses.push((bookingsRes.reason as any)?.status)
      }

      if (usersRes.status === 'fulfilled') {
        this.users = usersRes.value
        this.canManageUsers = true
      } else {
        statuses.push((usersRes.reason as any)?.status)
      }

      if (pricesRes.status === 'fulfilled') {
        this.prices = pricesRes.value
        this.canManagePrices = true
      } else {
        statuses.push((pricesRes.reason as any)?.status)
      }

      if (
        !this.canManageBookings &&
        !this.canManageUsers &&
        !this.canManagePrices &&
        statuses.includes(401)
      ) {
        clearToken()
        this.$router.push('/login')
        return
      }

      this.loading = false
    },
    formatFullName(user: ManagerUser): string {
      return [user.surname, user.name, user.patronymic].filter(Boolean).join(' ')
    },
    async handleDismiss(user: ManagerUser) {
      this.error = ''
      this.successMessage = ''
      try {
        await dismissUser(user.id)
        this.successMessage = `Менеджер ${this.formatFullName(user)} уволен`
        this.users = await getUsers()
      } catch (e: any) {
        this.error = e?.message || 'Не удалось уволить менеджера'
      }
    },
    async handleSavePrice(price: PriceItem) {
      this.error = ''
      this.successMessage = ''
      try {
        await updatePrice(price.id, price.value)
        this.successMessage = `Прайс ${price.code} обновлён`
      } catch (e: any) {
        this.error = e?.message || 'Не удалось обновить прайс'
      }
    },
  },
}
</script>

<template>
  <div class="container my-2">
    <div v-if="loading" class="alert alert-info mt-4">Загрузка данных...</div>
    <div v-if="error" class="alert alert-danger mt-4">{{ error }}</div>
    <div v-if="successMessage" class="alert alert-success mt-4">{{ successMessage }}</div>

    <section v-if="canManageBookings" class="py-5">
      <div class="mb-4 d-flex justify-content-between align-items-center">
        <h2>Управление заявками на бронирование</h2>
      </div>
      <table class="table">
        <tr>
          <th>#</th>
          <th>code</th>
          <th>Статус</th>
          <th>Дата заезда</th>
          <th>Дата отъезда</th>
          <th>Категория номера</th>
          <th></th>
        </tr>
        <tr v-for="(booking, index) in bookings" :key="booking.id">
          <td>{{ index + 1 }}</td>
          <td>{{ booking.code }}</td>
          <td>{{ booking.status }}</td>
          <td>{{ booking.arr_date }}</td>
          <td>{{ booking.dep_date }}</td>
          <td>{{ booking.room_category }}</td>
          <td>
            <router-link
              :to="{ path: '/booking', query: { code: booking.code } }"
              class="btn btn-primary btn-sm"
            >
              Редактировать
            </router-link>
          </td>
        </tr>
      </table>
    </section>

    <hr v-if="canManageBookings && canManageUsers">

    <section v-if="canManageUsers" class="py-5">
      <div class="mb-4 d-flex justify-content-between align-items-center">
        <h2>Управление менеджерами</h2>
        <router-link to="/add-manager" class="btn btn-sm btn-success">Добавить менеджера</router-link>
      </div>
      <table class="table">
        <tr>
          <th>#</th>
          <th>ФИО</th>
          <th>login</th>
          <th>Статус</th>
          <th>Фото</th>
          <th></th>
        </tr>
        <tr v-for="(user, index) in users" :key="user.id">
          <td>{{ index + 1 }}</td>
          <td>{{ formatFullName(user) }}</td>
          <td>{{ user.login }}</td>
          <td>{{ user.status }}</td>
          <td>
            <img
              :src="user.photo_file || '/assets/images/reviews-user-photo.jpg'"
              class="img-thumbnail"
              width="100"
              alt=""
            >
          </td>
          <td>
            <button
              v-if="user.status === 'working'"
              type="button"
              class="btn btn-danger btn-sm"
              @click="handleDismiss(user)"
            >
              Уволить
            </button>
          </td>
        </tr>
      </table>
    </section>

    <hr v-if="canManageUsers && canManagePrices">

    <section v-if="canManagePrices" class="py-5">
      <div class="mb-4 d-flex justify-content-between align-items-center">
        <h2>Управление прайсами</h2>
        <router-link to="/add-price" class="btn btn-sm btn-success">Добавить прайс</router-link>
      </div>
      <table class="table">
        <tr>
          <th>#</th>
          <th>code</th>
          <th>Категория номера</th>
          <th>Дата начала действия</th>
          <th>Цена за номер в день</th>
        </tr>
        <tr v-for="(price, index) in prices" :key="price.id">
          <td>{{ index + 1 }}</td>
          <td>{{ price.code }}</td>
          <td>{{ price.room_category }}</td>
          <td>{{ price.start_date }}</td>
          <td>
            <form class="d-flex d-inline-flex gap-2" @submit.prevent="handleSavePrice(price)">
              <input v-model="price.value" type="text" class="form-control">
              <button type="submit" class="btn btn-primary">
                Сохранить
              </button>
            </form>
          </td>
        </tr>
      </table>
    </section>
  </div>
</template>
