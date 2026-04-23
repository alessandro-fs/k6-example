//https://grafana.com/docs/k6/latest/get-started/running-k6/
import http from 'k6/http';
import { check, sleep } from 'k6';
import { htmlReport } from "https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js";
import { textSummary } from "https://jslib.k6.io/k6-summary/0.0.1/index.js";

let startTime = new Date();

export const options = {
  // stages: [
  //   { duration: '30s', target: 1 },
  //   { duration: '2m', target: 10 },
  //   { duration: '2m', target: 20 },
  //   { duration: '2m', target: 30 },
  //   { duration: '30', target: 2 }
  // ],
  vus: 20,
  iterations: 250,
  rps: 5,
  duration: '20m',
  insecureSkipTLSVerify: true
};

export default function () {  
  const url = 'https://abcbrasil-canais-template-api.h.abcbrasil.com.br/api/v1/examplemongodb';

  const params = {
    headers: {
      'Content-Type': 'application/json',      
      'ABC_APIKey': '6A46F29A-54B5-42D5-B5FE-CE6BC9FF64DF'
    },
  };
  let randomUserId = gerarGUID();
  const payload = JSON.stringify({
        "canal": "Ibpj",
        "codigoCrc": 45,
        "cadastradoPor": "Alessandro Ferreira da Silva",
        "transacoes": [
            {
            "tipo": "Boleto",
            "descricao": "Boleto",
            "valor": 1000
          },
          {
            "tipo": "TED",
            "descricao": "Transferências para outros bancos",
            "valor": 2500
          },
          {
            "tipo": "TributosConcessionarias",
            "descricao": "Tributos e concessionárias",
            "valor": 3500
          },
          {
            "tipo": "TefAbc",
            "descricao": "Transferências entre contas ABC",
            "valor": 4500
          },
          {
            "tipo": "Pix",
            "descricao": "Pix",
            "valor": 5500
          }
        ],
        "usuarioId": randomUserId
  });
  //console.log(payload);
  const response = http.post(url,payload,params);
  const res = JSON.parse(response.body);

  check(response, { 'MongoDb status was 201': (r) => r.status == 201 && JSON.parse(r.body).success == true });  
  //console.log(response.body);
  //console.log(payload);

  if(res.status == 201){
    console.log(`Response time was : ${(response.timings.duration/1000).toFixed(2)} s`);    
  }

  if(response.status != 201){
    console.log(response);
    console.log(`Error post MongoDb : ${res.success} | Response time was : ${(response.timings.duration/1000).toFixed(2)} s`);
  }
}

export function handleSummary(data) {  
  return {
    "Result-MongoDb-Post-k6.html": htmlReport(data), stdout: textSummary(data, { indent: " ", enableColors: true }),
  };
}



function gerarGUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

// Exemplo de uso:
//console.log(gerarGUID());


