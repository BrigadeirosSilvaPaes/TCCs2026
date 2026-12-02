import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent,
  IonImg,
  IonButton,
  IonIcon,
  IonFooter,
  IonTabBar,
  IonTabButton,
  IonLabel
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {homeOutline,informationCircleOutline,timeOutline,personOutline,volumeHighOutline,heart,headsetOutline} from 'ionicons/icons';
@Component({
  selector: 'app-as',
  templateUrl: './as.page.html',
  styleUrls: ['./as.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonContent,
    IonImg,
    IonButton,
    IonIcon,
    IonFooter,
    IonTabBar,
    IonTabButton,
    IonLabel
  ],
})
export class AsPage {

  abaAtual = 'inicio';
  historico: any[] = [];

  constructor() {
    addIcons({homeOutline,informationCircleOutline,timeOutline,personOutline,volumeHighOutline,heart,headsetOutline});
    const dados = localStorage.getItem('historico');
    this.historico = dados ? JSON.parse(dados) : [];
  }
  mudarAba(aba: string) {
    this.abaAtual = aba;
  }

  async acionarBotao() {
  const registro = {
    data: new Date().toLocaleDateString('pt-BR'),
    hora: new Date().toLocaleTimeString('pt-BR')
  };

  this.historico.unshift(registro);
  localStorage.setItem('historico', JSON.stringify(this.historico));

  try {
    const resposta = await fetch('http://192.168.1.250/acionar');

    if (resposta.ok) {
      alert('ESP32 acionado com sucesso!');
    } else {
      alert('Erro ao acionar ESP32');
    }

  } catch (erro) {    console.log(erro);
  }
}
}
