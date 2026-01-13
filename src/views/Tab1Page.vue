<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button color="primary"></ion-menu-button>
        </ion-buttons>
        <ion-title>Historique & Rapports</ion-title>
      </ion-toolbar>
      <ion-toolbar>
        <div class="filters-container">
          <!-- Date Filter (Day) -->
          <div class="filter-item">
            <ion-input
              type="date"
              v-model="filterDate"
              class="date-input"
              aria-label="Filter Date"
            ></ion-input>
          </div>
          
          <!-- Category Filter -->
          <div class="filter-item">
            <ion-select 
              v-model="filterCategory" 
              placeholder="Toutes catégories" 
              interface="popover"
              class="category-select"
            >
              <ion-select-option value="all">Toutes catégories</ion-select-option>
              <ion-select-option v-for="cat in allCategories" :key="cat" :value="cat">
                {{ cat }}
              </ion-select-option>
            </ion-select>
          </div>
        </div>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true">
      <div class="list-container">
        <div v-if="filteredTransactions.length === 0" class="empty-state">
          <p>Aucune transaction trouvée pour cette période.</p>
        </div>

        <ion-list lines="none" class="transaction-list">
          <ion-item v-for="t in filteredTransactions" :key="t.id" class="transaction-item">
            <div slot="start" class="category-icon" :class="t.type">
              {{ t.category.charAt(0) }}
            </div>
            <ion-label>
              <div class="item-header">
                <h2>{{ t.category }}</h2>
                <span class="item-date">{{ formatDate(t.date) }}</span>
              </div>
              <p>{{ t.description || 'Pas de description' }}</p>
            </ion-label>
            <div slot="end" class="amount" :class="t.type">
              {{ t.type === 'income' ? '+' : '-' }} {{ formatMoney(t.amount) }}
            </div>
          </ion-item>
        </ion-list>
      </div>
    </ion-content>

    <ion-footer>
      <ion-toolbar color="primary">
        <div class="footer-summary">
          <span>Total</span>
          <span class="total-amount">{{ formatMoney(totalSum) }}</span>
        </div>
      </ion-toolbar>
    </ion-footer>
  </ion-page>
</template>

<script setup lang="ts">
import { 
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonList, IonItem, IonLabel, IonFooter, IonInput,
  IonSelect, IonSelectOption, onIonViewWillEnter,
  IonButtons, IonMenuButton
} from '@ionic/vue';
import { ref, computed } from 'vue';
import { apiService } from '@/services/api';

// Types (Mirrored from Tab 3)
type TransactionType = 'income' | 'expense';
interface Transaction {
  id: number;
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  date: string;
}

// State
const transactions = ref<Transaction[]>([]);
const filterDate = ref(new Date().toISOString().slice(0, 10)); // Current YYYY-MM-DD
const filterCategory = ref('all');

// Categories (Merged from Tab 3 - French)
const allCategories = [
  'Alimentation', 'Transport', 'Shopping', 'Factures', 'Divertissement', 'Santé', 
  'Salaire', 'Freelance', 'Cadeau', 'Investissement', 'Autre'
];

// Data Loading
const loadData = async () => {
  const data = await apiService.getData();
  transactions.value = data.compta || [];
};

// Refresh data every time the view is entered
onIonViewWillEnter(() => {
  loadData();
});

// Computeds
const filteredTransactions = computed(() => {
  return transactions.value.filter(t => {
    // Date Filter (YYYY-MM-DD)
    const txDay = t.date.split('T')[0];
    const dateMatch = !filterDate.value || txDay === filterDate.value;

    // Category Filter
    const catMatch = filterCategory.value === 'all' || t.category === filterCategory.value;

    return dateMatch && catMatch;
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
});

const totalSum = computed(() => {
  return filteredTransactions.value.reduce((sum, t) => {
    return t.type === 'income' ? sum + t.amount : sum - t.amount;
  }, 0);
});

// Formatting
const formatMoney = (val: number) => {
  return val.toLocaleString('fr-FR') + ' Ar';
};

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
};
</script>

<style scoped>
.filters-container {
  display: flex;
  padding: 8px 16px;
  gap: 12px;
  background: white;
}

.filter-item {
  flex: 1;
  background: #f7f7f9;
  border-radius: 10px;
  overflow: hidden;
}

.date-input {
  --padding-start: 10px;
  font-size: 14px;
}

.category-select {
  --padding-start: 10px;
  width: 100%;
  font-size: 14px;
}

.list-container {
  background: var(--ion-color-light);
  min-height: 100%;
  padding: 16px;
}

.transaction-list {
  background: transparent;
  padding: 0;
}

.transaction-item {
  --background: white;
  --border-radius: 16px;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.02);
  --padding-start: 12px;
  --inner-padding-end: 12px;
}

.category-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 18px;
  margin-right: 12px;
}

.category-icon.income { background: rgba(var(--ion-color-success-rgb), 0.1); color: var(--ion-color-success); }
.category-icon.expense { background: rgba(var(--ion-color-danger-rgb), 0.1); color: var(--ion-color-danger); }

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2px;
}

.item-date {
  font-size: 12px;
  color: #999;
}

.amount {
  font-weight: 700;
  font-size: 15px;
}
.amount.income { color: var(--ion-color-success); }
.amount.expense { color: var(--ion-color-danger); }

.footer-summary {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  font-weight: 600;
  font-size: 18px;
}

.empty-state {
  text-align: center;
  color: #999;
  margin-top: 40px;
}
</style>
