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
  iterations: 25,
  rps: 5,
  duration: '20m',
  insecureSkipTLSVerify: true
};

export default function () {  
  const url = 'https://abcbrasil-canais-template-api.h.abcbrasil.com.br/api/v1/examplemongodb?Canal=Ibpj&CodigoCrc=45&NumeroPagina=1&ItensPorPagina=100';

  const params = {
    headers: {
      'Content-Type': 'application/json',      
      'ABC_APIKey': '6A46F29A-54B5-42D5-B5FE-CE6BC9FF64DF'
    },
  };
  
  const response = http.get(url,params);
  const res = JSON.parse(response.body);

  check(response, { 'MongoDb status was 200': (r) => r.status == 200 && JSON.parse(r.body).success == true });  
  //console.log(response);
  //console.log(response.body);
  //console.log(payload);

  if(res.status == 200){
    console.log(`Response time was : ${(response.timings.duration/1000).toFixed(2)} s`);    
  }

  if(response.status != 200){
    console.log(response);
    console.log(`Error post MongoDb : ${res.success} | Response time was : ${(response.timings.duration/1000).toFixed(2)} s`);
  }
}

export function handleSummary(data) {
  var reportDate = "Result-MongoDb-Post-k6" + new Date().toDateString() + ".html";  
  return {
    "Result-MongoDb-Get-k6.html": htmlReport(data), stdout: textSummary(data, { indent: " ", enableColors: true }),
  };
}