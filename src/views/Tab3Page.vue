<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button color="primary"></ion-menu-button>
        </ion-buttons>
        <ion-title>Comptabilité</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true">
      <ion-header collapse="condense">
        <ion-toolbar>
          <ion-title size="large">Comptabilité</ion-title>
        </ion-toolbar>
      </ion-header>

      <div class="container">
        
        <!-- Balance Card -->
        <div class="balance-card">
          <div class="card-label">Solde Total</div>
          <div class="balance-amount">{{ formatMoney(balance) }}</div>
          <div class="balance-row">
            <div class="stat-item income">
              <span class="icon">↓</span>
              <span class="val">{{ formatMoney(totalIncome) }}</span>
            </div>
            <div class="stat-item expense">
              <span class="icon">↑</span>
              <span class="val">{{ formatMoney(totalExpense) }}</span>
            </div>
          </div>
        </div>

        <!-- Add Transaction Form -->
        <div class="form-card">
          <h3 class="section-title">Nouvelle Transaction</h3>
          
          <!-- Type Segment -->
          <ion-segment v-model="type" class="type-segment">
            <ion-segment-button value="expense">
              <ion-label>Dépense</ion-label>
            </ion-segment-button>
            <ion-segment-button value="income">
              <ion-label>Revenu</ion-label>
            </ion-segment-button>
          </ion-segment>

          <div class="input-group">
            <ion-input
              label="Montant (Ar)"
              label-placement="floating"
              type="number"
              v-model.number="amount"
              placeholder="0"
              class="custom-input"
            ></ion-input>
          </div>

          <div class="input-group">
            <ion-select 
              label="Catégorie" 
              label-placement="floating" 
              v-model="category" 
              placeholder="Choisir une catégorie"
              interface="popover"
            >
              <ion-select-option v-for="cat in currentCategories" :key="cat" :value="cat">
                {{ cat }}
              </ion-select-option>
            </ion-select>
          </div>

          <div class="input-group">
            <ion-input
              label="Description"
              label-placement="floating"
              v-model="description"
              placeholder="C'est pour quoi ?"
              class="custom-input"
            ></ion-input>
          </div>

          <ion-button expand="block" shape="round" class="add-btn" @click="addTransaction">
            Ajouter {{ type === 'income' ? 'Revenu' : 'Dépense' }}
          </ion-button>
        </div>

        <!-- Recent Transactions -->
        <div class="list-section">
          <h3 class="section-title">Historique Récent</h3>
          
          <div v-if="transactions.length === 0" class="empty-state">
            <p>Aucune transaction pour le moment.</p>
          </div>

          <ion-list lines="none" class="transaction-list">
            <ion-item-sliding v-for="t in transactions" :key="t.id">
              <ion-item class="transaction-item">
                <div slot="start" class="category-icon" :class="t.type">
                  {{ t.category.charAt(0) }}
                </div>
                <ion-label>
                  <h2>{{ t.category }}</h2>
                  <p>{{ t.description || 'Pas de description' }}</p>
                  <p class="date">{{ formatDate(t.date) }}</p>
                </ion-label>
                <div slot="end" class="amount" :class="t.type">
                  {{ t.type === 'income' ? '+' : '-' }} {{ formatMoney(t.amount) }}
                </div>
              </ion-item>

              <ion-item-options side="end">
                <ion-item-option color="danger" @click="deleteTransaction(t.id)">
                  Supprimer
                </ion-item-option>
              </ion-item-options>
            </ion-item-sliding>
          </ion-list>
        </div>

      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { 
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonSegment, IonSegmentButton, IonLabel, IonInput,
  IonSelect, IonSelectOption, IonButton, IonList,
  IonItem, IonItemSliding, IonItemOptions, IonItemOption,
  IonButtons, IonMenuButton, onIonViewWillEnter
} from '@ionic/vue';
import { ref, computed } from 'vue';
import { apiService } from '@/services/api';

// Types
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
const type = ref<TransactionType>('expense');
const amount = ref<number | undefined>(undefined);
const category = ref('');
const description = ref('');
const transactions = ref<Transaction[]>([]);

// Categories
const expenseCategories = ['Alimentation', 'Transport', 'Shopping', 'Factures', 'Divertissement', 'Santé', 'Autre'];
const incomeCategories = ['Salaire', 'Freelance', 'Cadeau', 'Investissement', 'Autre'];

const currentCategories = computed(() => type.value === 'expense' ? expenseCategories : incomeCategories);

// Computeds
const totalIncome = computed(() => 
  transactions.value.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
);
const totalExpense = computed(() => 
  transactions.value.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
);
const balance = computed(() => totalIncome.value - totalExpense.value);

// Actions
const addTransaction = async () => {
  if (!amount.value || !category.value) return;

  const newTx: Transaction = {
    id: Date.now(),
    type: type.value,
    amount: amount.value,
    category: category.value,
    description: description.value,
    date: new Date().toISOString()
  };

  transactions.value.unshift(newTx);
  await saveAllData();

  // Reset important fields
  amount.value = undefined;
};

const deleteTransaction = async (id: number) => {
  transactions.value = transactions.value.filter(t => t.id !== id);
  await saveAllData();
};

// Formatting
const formatMoney = (val: number) => {
  return val.toLocaleString('fr-FR') + ' Ar';
};

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('fr-FR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
};

// Data Management
const loadData = async () => {
  const data = await apiService.getData();
  transactions.value = data.compta || [];
};

const saveAllData = async () => {
  const currentData = await apiService.getData(); // Get fresh data to avoid overwriting other sections maybe? 
  // actually simpler to just overwrite specific key in cached logic if we had store, but here we read-modify-write entire object
  // Be careful not to lose calculator data if we don't have it in memory here.
  // Best approach: Get full data, update compta, save full data.
  
  const newData = {
    ...currentData,
    compta: transactions.value
  };
  await apiService.saveData(newData);
};

onIonViewWillEnter(() => {
  loadData();
});
</script>

<style scoped>
.container {
  padding: 20px;
  background: var(--ion-color-light);
  min-height: 100%;
}

/* Balance Card */
.balance-card {
  background: linear-gradient(135deg, var(--ion-color-primary) 0%, var(--ion-color-secondary) 100%);
  color: white;
  border-radius: 20px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 10px 20px rgba(var(--ion-color-primary-rgb), 0.3);
}

.card-label {
  font-size: 14px;
  opacity: 0.9;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  margin-bottom: 4px;
}

.balance-amount {
  font-size: 32px;
  font-weight: 800;
  margin-bottom: 20px;
}

.balance-row {
  display: flex;
  justify-content: space-between;
}

.stat-item {
  display: flex;
  flex-direction: column;
}

.stat-item .icon {
  font-size: 12px;
  margin-bottom: 2px;
}

.stat-item .val {
  font-weight: 600;
  font-size: 16px;
}

.stat-item.income .icon { color: #81ffc4; } 
.stat-item.expense .icon { color: #ffb4b4; }

/* Form Card */
.form-card {
  background: white;
  border-radius: 20px;
  padding: 20px;
  box-shadow: 0 5px 15px rgba(0,0,0,0.05);
  margin-bottom: 24px;
}

.section-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--ion-color-dark);
  margin-top: 0;
  margin-bottom: 16px;
}

.type-segment {
  margin-bottom: 16px;
}

.input-group {
  margin-bottom: 12px;
  background: #f7f7f9;
  border-radius: 12px;
  padding-left: 8px;
}

.input-group ion-input, 
.input-group ion-select {
  --padding-start: 8px;
}

.add-btn {
  margin-top: 20px;
  font-weight: 600;
}

/* History List */
.list-section {
  padding-bottom: 40px;
}

.transaction-list {
  background: transparent;
  padding: 0;
}

.transaction-item {
  --background: white;
  --border-radius: 16px;
  --padding-start: 16px;
  --inner-padding-end: 16px;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.02);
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
  margin-right: 16px;
}

.category-icon.income {
  background: rgba(var(--ion-color-success-rgb), 0.1);
  color: var(--ion-color-success);
}

.category-icon.expense {
  background: rgba(var(--ion-color-danger-rgb), 0.1);
  color: var(--ion-color-danger);
}

.amount {
  font-weight: 700;
  font-size: 15px;
}

.amount.income { color: var(--ion-color-success); }
.amount.expense { color: var(--ion-color-danger); }

.date {
  font-size: 12px;
  color: #999;
}

.empty-state {
  text-align: center;
  color: #999;
  padding: 20px;
}
</style>
