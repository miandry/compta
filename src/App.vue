<template>
  <ion-app>
    <ion-menu content-id="main-content" type="overlay">
      <ion-header>
        <ion-toolbar color="primary">
          <ion-title>Menu</ion-title>
        </ion-toolbar>
      </ion-header>
      <ion-content class="menu-content">
        <!-- Profile Section -->
        <div class="menu-profile">
          <div class="avatar">U</div>
          <div class="user-info">
            <h3>Utilisateur</h3>
            <p>utilisateur@example.com</p>
          </div>
        </div>

        <ion-list lines="none" class="menu-list">
          <ion-menu-toggle :auto-hide="false">
            <ion-item router-link="/tabs/tab3" router-direction="root" class="menu-item">
              <ion-icon slot="start" :icon="walletOutline"></ion-icon>
              <ion-label>Comptabilité</ion-label>
            </ion-item>
            
            <ion-item router-link="/tabs/tab2" router-direction="root" class="menu-item">
              <ion-icon slot="start" :icon="calculatorOutline"></ion-icon>
              <ion-label>Calculatrice</ion-label>
            </ion-item>
            
            <ion-item router-link="/tabs/tab1" router-direction="root" class="menu-item">
              <ion-icon slot="start" :icon="timeOutline"></ion-icon>
              <ion-label>Historique</ion-label>
            </ion-item>

            <div class="separator"></div>

            <ion-item button class="menu-item">
              <ion-icon slot="start" :icon="settingsOutline"></ion-icon>
              <ion-label>Paramètres</ion-label>
            </ion-item>
            
            <ion-item button class="menu-item">
              <ion-icon slot="start" :icon="helpCircleOutline"></ion-icon>
              <ion-label>Aide</ion-label>
            </ion-item>
          </ion-menu-toggle>
        </ion-list>
      </ion-content>
    </ion-menu>
    <ion-router-outlet id="main-content" />
  </ion-app>
</template>

<script setup lang="ts">
import { 
  IonApp, 
  IonRouterOutlet, 
  IonMenu, 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonContent, 
  IonList, 
  IonItem, 
  IonLabel, 
  IonIcon,
  IonMenuToggle
} from '@ionic/vue';
import { 
  walletOutline, 
  calculatorOutline, 
  timeOutline, 
  settingsOutline, 
  helpCircleOutline 
} from 'ionicons/icons';
</script>

<style scoped>
.menu-content {
  --background: #ffffff;
}

.menu-profile {
  padding: 30px 20px;
  background: var(--ion-color-primary);
  color: white;
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 10px;
}

.avatar {
  width: 50px;
  height: 50px;
  background: rgba(255,255,255,0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: bold;
}

.user-info h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.user-info p {
  margin: 4px 0 0 0;
  font-size: 14px;
  opacity: 0.8;
}

.menu-list {
  padding: 10px;
}

.menu-item {
  --background: transparent;
  --border-radius: 10px;
  --padding-start: 10px;
  --color: #333;
  margin-bottom: 5px;
}

.menu-item ion-icon {
  color: var(--ion-color-medium);
}

.separator {
  height: 1px;
  background: #f0f0f0;
  margin: 10px 0;
}
</style>
