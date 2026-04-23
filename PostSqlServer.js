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
  const url = 'https://abcbrasil-canais-template-api.h.abcbrasil.com.br/api/v1/examplesqlserver';

  const params = {
    headers: {
      'Content-Type': 'application/json',      
      'ABC_APIKey': '6A46F29A-54B5-42D5-B5FE-CE6BC9FF64DF'
    },
  };
  let randomCpf = gerarCPF();
  const payload = JSON.stringify({
      "nome": "K6 TEST",
      "cpfCnpj": randomCpf,
      "observacao": "K6 OBSERVAÇÃO",
      "telefone": "99-99999999",
      "email": "k6@runtest.com"
  });

  const response = http.post(url,payload,params);
  const res = JSON.parse(response.body);

  check(response, { 'SqlServer status was 201': (r) => r.status == 201 && JSON.parse(r.body).success == true });  
  //console.log(response.body);
  //console.log(payload);

  if(res.status == 201){
    console.log(`Response time was : ${(response.timings.duration/1000).toFixed(2)} s`);    
  }

  if(response.status != 201){
    console.log(response);
    console.log(`Error post SqlServer : ${res.success} | Response time was : ${(response.timings.duration/1000).toFixed(2)} s`);
  }
}

export function handleSummary(data) {
  var reportDate = "Result-SqlServer-Post-k6" + new Date().toDateString() + ".html";  
  return {
    "Result-SqlServer-Post-k6.html": htmlReport(data), stdout: textSummary(data, { indent: " ", enableColors: true }),
  };
}


function gerarCPF() {
    // Gera os 9 primeiros dígitos aleatórios
    let cpf = [];
    for (let i = 0; i < 9; i++) {
        cpf.push(Math.floor(Math.random() * 10));
    }

    // Calcula o primeiro dígito verificador
    let soma1 = 0;
    for (let i = 0; i < 9; i++) {
        soma1 += cpf[i] * (10 - i);
    }
    let digito1 = soma1 % 11;
    digito1 = digito1 < 2 ? 0 : 11 - digito1;
    cpf.push(digito1);

    // Calcula o segundo dígito verificador
    let soma2 = 0;
    for (let i = 0; i < 10; i++) {
        soma2 += cpf[i] * (11 - i);
    }
    let digito2 = soma2 % 11;
    digito2 = digito2 < 2 ? 0 : 11 - digito2;
    cpf.push(digito2);

    // Retorna o CPF formatado
    return cpf.join('');
}

// Exemplo de uso:
//console.log(gerarCPF());

