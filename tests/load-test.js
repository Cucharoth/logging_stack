/**
 * This is a k6 based load test script.
 * It simulates multiple users accessing the user-service and order-service endpoints.
 * 
 * To run this test, ensure you have k6 installed and execute:
 * k6 run tests/load-test.js
 */


import http from "k6/http";
import { sleep } from "k6";

export let options = {
    vus: 10, // 10 virtual users
    duration: "5m", // test runs for 1 minute
};

export default function () {
    // Random number of requests for user-service (10–1)
    const userRequests = Math.floor(Math.random() * 10) + 1;
    for (let i = 0; i < userRequests; i++) {
        http.get("http://localhost:34001/users/7962e2c9-5fa3-4760-ba50-d3bf82fac978");
    }

    // Random number of requests for order-service (20–1)
    const orderRequests = Math.floor(Math.random() * 20) + 1;
    for (let i = 0; i < orderRequests; i++) {
        http.get("http://localhost:34001/orders/e71e7560-c676-4690-91bb-5921fe660b12");
    }

    // Random sleep between 0.5s and 1.5s per iteration
    sleep(0.5 + Math.random());
}
