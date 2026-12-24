import { Router } from "express";
import { requireAuth, requireRole } from "../../middleware/auth.ts";
import paymentController from "./payment.controller.ts";
import SSLCommerzPayment from "sslcommerz-lts";
import 'dotenv/config'

export const paymentRouter = Router();

paymentRouter.get("/", requireAuth, requireRole("admin"), paymentController.getAllPayments);
paymentRouter.get("/init", (req, res) => {
     const data = {
        total_amount: 100,
        currency: 'BDT',
        tran_id: `REF_${Date.now()}_${Math.floor(Math.random() * 10000)}`, // unique tran_id per request
        success_url: 'http://localhost:3000/payment/success',
        fail_url: 'http://localhost:3000/payment/failure',
        cancel_url: 'http://localhost:3000/payment/failure',
        ipn_url: 'http://localhost:3000/ipn',
        shipping_method: 'Courier',
        product_name: 'Computer.',
        product_category: 'Electronic',
        product_profile: 'general',
        cus_name: 'Customer Name',
        cus_email: 'customer@example.com',
        cus_add1: 'Dhaka',
        cus_add2: 'Dhaka',
        cus_city: 'Dhaka',
        cus_state: 'Dhaka',
        cus_postcode: '1000',
        cus_country: 'Bangladesh',
        cus_phone: '01711111111',
        cus_fax: '01711111111',
        ship_name: 'Customer Name',
        ship_add1: 'Dhaka',
        ship_add2: 'Dhaka',
        ship_city: 'Dhaka',
        ship_state: 'Dhaka',
        ship_postcode: 1000,
        ship_country: 'Bangladesh',
    };

    const sslcz = new SSLCommerzPayment(process.env.SSLCOMMERZ_STORE_ID,
         process.env.SSLCOMMERZ_STORE_PASSWORD,
          process.env.SSLCOMMERZ_IS_LIVE === 'true');
    sslcz.init(data).then(apiResponse => {
        console.log('SSLCommerz init response:', apiResponse)
        if (apiResponse.status === 'SUCCESS' && apiResponse.GatewayPageURL) {
            // Redirect the user to payment gateway
            res.send({
                success: true,
                url: apiResponse.GatewayPageURL,
                response: apiResponse
            })
        } else {
            res.status(400).send({
                success: false,
                status: apiResponse.status,
                failedreason: apiResponse.failedreason,
                response: apiResponse
            })
        }
    }).catch((err: unknown) => {
        console.error('SSLCommerz init error:', err)
        res.status(500).send({
            success: false,
            status: 'ERROR',
            detail: err instanceof Error ? err.message : 'Payment initiation failed',
        })
    });
});
