<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button color="primary"></ion-menu-button>
        </ion-buttons>
        <ion-title>Calculatrice</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="setOpen(true)">
            Historique
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true">
      <ion-header collapse="condense">
        <ion-toolbar>
          <ion-title size="large">Calculatrice</ion-title>
        </ion-toolbar>
      </ion-header>

      <div class="calculator-container">
        <div class="calculator-body">
          <!-- Display -->
          <div class="display">
            <!-- Show the live formatted expression -->
            <div class="expression-display">{{ formattedExpression }}</div>
            <!-- Show current result preview or final result -->
            <div class="result-display">{{ currentResult || '0' }}</div>
          </div>

          <!-- Note Input -->
          <div class="note-container">
            <ion-input 
              v-model="note" 
              placeholder="Ajouter une note (ex: #courses)" 
              class="note-input"
              clear-input
            ></ion-input>
          </div>

          <!-- Keypad -->
          <div class="keypad">
            <button class="btn btn-secondary" @click="clear">AC</button>
            <button class="btn btn-secondary" @click="deleteChar">DEL</button>
            <button class="btn btn-secondary" @click="append('%')">%</button>
            <button class="btn btn-primary" @click="append('/')">÷</button>

            <button class="btn" @click="append('7')">7</button>
            <button class="btn" @click="append('8')">8</button>
            <button class="btn" @click="append('9')">9</button>
            <button class="btn btn-primary" @click="append('*')">×</button>

            <button class="btn" @click="append('4')">4</button>
            <button class="btn" @click="append('5')">5</button>
            <button class="btn" @click="append('6')">6</button>
            <button class="btn btn-primary" @click="append('-');">−</button>

            <button class="btn" @click="append('1')">1</button>
            <button class="btn" @click="append('2')">2</button>
            <button class="btn" @click="append('3')">3</button>
            <button class="btn btn-primary" @click="append('+')">+</button>

            <button class="btn zero-btn" @click="append('0')">0</button>
            <button class="btn" @click="append('.')">.</button>
            <button class="btn btn-primary" @click="calculate">=</button>
          </div>
        </div>
      </div>

      <!-- History Modal -->
      <ion-modal :is-open="isHistoryOpen" @didDismiss="setOpen(false)">
        <ion-header>
          <ion-toolbar>
            <ion-title>Historique</ion-title>
            <ion-buttons slot="end">
              <ion-button @click="setOpen(false)">Fermer</ion-button>
            </ion-buttons>
          </ion-toolbar>
        </ion-header>
        <ion-content class="ion-padding">
          <ion-list v-if="history.length > 0">
            <ion-item v-for="(item, index) in history" :key="index" button @click="loadHistory(item)">
              <ion-label>
                <h2>{{ item.expression }}</h2>
                <p>= {{ item.result }}</p>
                <p v-if="item.note" class="history-note">Note : {{ item.note }}</p>
              </ion-label>
            </ion-item>
          </ion-list>
          <div v-else class="no-history">
            <p>Aucun historique.</p>
          </div>
          <ion-button v-if="history.length > 0" expand="block" color="danger" class="ion-margin-top" @click="clearHistory">
            Effacer l'historique
          </ion-button>
        </ion-content>
      </ion-modal>

    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { 
  IonPage, 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonContent,
  IonButtons,
  IonButton,
  IonModal,
  IonList,
  IonItem,
  IonLabel,
  IonInput,
  IonMenuButton
} from '@ionic/vue';
import { ref, computed, onMounted } from 'vue';
import { apiService } from '@/services/api';

// State
const expression = ref('');
const currentResult = ref('');
const note = ref('');
const isHistoryOpen = ref(false);
const history = ref<{ expression: string; result: string; note?: string }[]>([]);

// Formats the raw expression string for display (e.g. * -> ×)
const formattedExpression = computed(() => {
  return expression.value
    .replace(/\*/g, ' × ')
    .replace(/\//g, ' ÷ ')
    .replace(/\+/g, ' + ')
    .replace(/-/g, ' − ');
});

// History Modal Control
const setOpen = (state: boolean) => {
  isHistoryOpen.value = state;
  if (state) {
    loadHistoryFromStorage();
  }
};

// Keypad Actions
const append = (char: string) => {
  const operators = ['+', '-', '*', '/', '%'];
  const lastChar = expression.value.slice(-1);

  if (operators.includes(char) && operators.includes(lastChar)) {
    expression.value = expression.value.slice(0, -1) + char;
    return;
  }
  
  expression.value += char;
};

const clear = () => {
  expression.value = '';
  currentResult.value = '';
  note.value = '';
};

const deleteChar = () => {
  expression.value = expression.value.slice(0, -1);
};

const calculate = async () => {
  try {
    if (!expression.value) return;
    
    let evalString = expression.value.replace(/%/g, '/100');
    
    if (!/^[\d\.\+\-\*\/\(\)\s]+$/.test(evalString)) {
      currentResult.value = 'Erreur';
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-implied-eval
    const result = new Function('return ' + evalString)();
    
    const resultStr = Number(result).toLocaleString('fr-FR', { maximumFractionDigits: 8 });
    
    // Create history item
    const newItem = { 
      expression: formattedExpression.value, 
      result: resultStr, 
      note: note.value 
    };

    // Add to local state
    history.value.unshift(newItem);
    if (history.value.length > 50) history.value.pop();
    
    // Save to API (Read full, Update Calculator, Save Full)
    await saveAllData();

    // Update display
    currentResult.value = resultStr;
    expression.value = String(result);
    // note.value = ''; 

  } catch (e) {
    currentResult.value = 'Erreur';
  }
};

const saveAllData = async () => {
  const currentData = await apiService.getData();
  const newData = {
    ...currentData,
    calculator: history.value
  };
  await apiService.saveData(newData);
};

const loadHistoryFromStorage = async () => {
  const data = await apiService.getData();
  history.value = data.calculator || [];
};

const loadHistory = (item: { expression: string; result: string; note?: string }) => {
  expression.value = item.result.replace(/,/g, ''); 
  currentResult.value = item.result;
  setOpen(false);
};

const clearHistory = async () => {
  history.value = [];
  await saveAllData();
};

// Load history on mount to populate state if desired, or just wait for modal open
onMounted(() => {
  loadHistoryFromStorage();
});
</script>

<style scoped>
.calculator-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  background-color: var(--ion-color-light);
  padding: 20px;
}

.calculator-body {
  width: 100%;
  max-width: 360px;
  background-color: #ffffff;
  border-radius: 30px;
  box-shadow: 0 20px 50px rgba(0,0,0,0.1);
  padding: 20px;
  display: flex;
  flex-direction: column;
}

.display {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: flex-end;
  height: 120px;
  margin-bottom: 20px;
  padding: 15px 20px;
  background-color: #f7f7f9;
  border-radius: 20px 20px 5px 5px; /* Rounded top, flatter bottom for note flow */
  word-wrap: break-word;
  word-break: break-all;
  overflow: hidden;
}

.note-container {
  margin-bottom: 15px;
  border-radius: 5px 5px 20px 20px;
  background-color: #f7f7f9;
  padding: 0 10px 5px 10px;
  margin-top: -15px; /* Merge visually with display */
}

.note-input {
  --background: transparent;
  --placeholder-color: #999;
  --color: #555;
  font-size: 0.9rem;
  text-align: right;
  min-height: 36px;
}

.expression-display {
  color: #757575;
  font-size: 1.2rem;
  min-height: 1.5rem;
  text-align: right;
  width: 100%;
  margin-bottom: 8px;
}

.result-display {
  color: var(--ion-color-dark);
  font-size: 2.5rem;
  font-weight: 600;
  text-align: right;
  width: 100%;
}

.keypad {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.btn {
  height: 65px;
  border-radius: 50%;
  border: none;
  font-size: 1.5rem;
  font-weight: 500;
  cursor: pointer;
  background-color: #f0f0f3;
  color: var(--ion-color-dark);
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  user-select: none;
}

.btn:active {
  transform: scale(0.95);
  background-color: #e0e0e3;
}

.btn-primary {
  background-color: var(--ion-color-primary);
  color: white;
}

.btn-primary:active {
  background-color: var(--ion-color-primary-shade);
}

.btn-secondary {
  color: var(--ion-color-primary);
  background-color: rgba(var(--ion-color-primary-rgb), 0.1);
  font-weight: 600;
  font-size: 1.2rem;
}

.zero-btn {
  grid-column: span 2;
  border-radius: 35px;
  justify-content: flex-start;
  padding-left: 28px;
}

.no-history {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
  color: #888;
}

.history-note {
  font-size: 0.85rem;
  color: #666;
  margin-top: 4px;
  font-style: italic;
}
</style>
