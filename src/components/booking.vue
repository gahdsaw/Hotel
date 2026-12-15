<script lang="ts">
import { getBooking, isAuthenticated, updateBookingStatus } from '../api/hotel'

export default {
  data() {
    return {
      searchInput: '',
      booking: null as any,
      selectedStatusId: '',
      loading: false,
      savingStatus: false,
      error: '',
      statusError: '',
      isAuth: isAuthenticated(),
    }
  },
  computed: {
    bookingCode(): string {
      const paramCode = typeof this.$route.params.code === 'string' ? this.$route.params.code : ''
      const queryCode = typeof this.$route.query.code === 'string' ? this.$route.query.code : ''
      return (paramCode || queryCode).trim()
    },
  },
  watch: {
    bookingCode() {
      this.loadBooking()
    },
  },
  mounted() {
    this.loadBooking()
    window.addEventListener('auth-changed', this.syncAuth)
  },
  beforeUnmount() {
    window.removeEventListener('auth-changed', this.syncAuth)
  },
  methods: {
    syncAuth() {
      this.isAuth = isAuthenticated()
    },
    async loadBooking() {
      const code = this.bookingCode
      this.searchInput = code
      this.booking = null
      this.error = ''
      this.statusError = ''

      if (!code) {
        return
      }

      this.loading = true
      try {
        const data = await getBooking(code)
        this.booking = data
        this.selectedStatusId = this.resolveStatusId(data?.status)
      } catch (e: any) {
        this.error = e?.message || 'Не удалось загрузить заявку'
      } finally {
        this.loading = false
      }
    },
    resolveStatusId(status: any): string {
      if (status === 1 || status === '1' || status === 'Ожидание') return '1'
      if (status === 2 || status === '2' || status === 'Согласована') return '2'
      if (status === 3 || status === '3' || status === 'Отклонена') return '3'
      return ''
    },
    submitSearch() {
      const code = this.searchInput.trim()
      this.$router.push({ path: '/booking', query: code ? { code } : {} })
    },
    async saveStatus() {
      if (!this.booking?.id || !this.selectedStatusId) {
        return
      }
      this.savingStatus = true
      this.statusError = ''
      try {
        await updateBookingStatus(this.booking.id, this.selectedStatusId)
        this.$router.push('/manage')
      } catch (e: any) {
        this.statusError = e?.message || 'Не удалось изменить статус заявки'
      } finally {
        this.savingStatus = false
      }
    },
    formatGuestName(guest: any): string {
      return [guest.surname, guest.name, guest.patronymic].filter(Boolean).join(' ')
    },
  },
}
</script>

<template>
  <div class="container w-50 border bg-light mt-5">
    <section class="p-5">
      <div v-if="!bookingCode">
        <h2 class="mb-4">Поиск заявки на бронирование</h2>
        <form class="d-flex gap-2" @submit.prevent="submitSearch">
          <input
            v-model="searchInput"
            type="search"
            class="form-control"
            placeholder="Введите код заявки"
            required
          >
          <button type="submit" class="btn btn-primary">Найти</button>
        </form>
      </div>

      <div v-else-if="loading" class="alert alert-info mb-0">Загрузка заявки...</div>

      <div v-else-if="error" class="alert alert-danger mb-0">
        {{ error }}
      </div>

      <div v-else-if="booking">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h2>Заявка на бронирование номера</h2>
          <div class="badge bg-primary">
            <h2 class="mb-0">{{ booking.code || bookingCode }}</h2>
          </div>
        </div>

        <div v-if="booking.status" class="my-2">
          <b>Статус:</b> {{ booking.status?.name || booking.status }}
        </div>
        <div v-if="booking.arr_date || booking.dep_date" class="my-2">
          <b>Даты проживания:</b> {{ booking.arr_date }} — {{ booking.dep_date }}
        </div>
        <div class="my-2">
          <b>Категория номера:</b>
          {{ booking.room_category?.name || booking.room_category || booking.category?.name || '—' }}
        </div>
        <div class="my-2">
          <b>Email:</b> {{ booking.email || '—' }}
        </div>
        <div class="my-2">
          <b>Телефон:</b> {{ booking.phone || '—' }}
        </div>
        <div class="my-2">
          <b>Город:</b> {{ booking.city || '—' }}
        </div>

        <div v-if="booking.guests && booking.guests.length" class="row mt-4">
          <div v-for="(guest, index) in booking.guests" :key="index" class="col-6">
            <div class="card mb-4">
              <div class="card-header d-flex justify-content-between bg-secondary bg-opacity-75 text-white">
                <h5 class="card-title mb-0">
                  Гость №{{ Number(index) + 1 }}
                </h5>
              </div>
              <div class="card-body">
                <div><b>ФИО: </b>{{ formatGuestName(guest) }}</div>
                <div><b>Дата рождения: </b>{{ guest.birthday }}</div>
                <div><b>Пол: </b>{{ guest.gender }}</div>
                <div>
                  <b>Тип документа: </b>{{ guest.document_type?.name || guest.document_type || guest.document_type_id }}
                </div>
                <div><b>Номер документа: </b>{{ guest.document_number }}</div>
              </div>
            </div>
          </div>
        </div>

        <form v-if="isAuth" class="mt-3" @submit.prevent="saveStatus">
          <div v-if="statusError" class="alert alert-danger">{{ statusError }}</div>
          <label class="form-label"><b>Статус заявки: </b></label>
          <select v-model="selectedStatusId" class="form-select" required>
            <option disabled value="">Статус заявки</option>
            <option value="1">Ожидание</option>
            <option value="2">Согласована</option>
            <option value="3">Отклонена</option>
          </select>
          <button type="submit" class="btn btn-success mt-4" :disabled="savingStatus">
            {{ savingStatus ? 'Сохранение...' : 'Сохранить' }}
          </button>
        </form>
      </div>
    </section>
  </div>
</template>
