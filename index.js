const express = require('express')
const crypto = require('crypto')
const app = express()

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// 你给的富友测试信息
const MCHNT_CD = '0001000F0040992'

const PRIVATE_KEY = `-----BEGIN PRIVATE KEY-----
MIICdQIBADANBgkqhkiG9w0BAQEFAASCAl8wggJbAgEAAoGBAJMr8NnRV7ve7Y5FEBium/TsU0fK5NvzvFpsYxPAQhBXY+EN0Bi2JEg790C1njk9Q3U36u2JBDHAiDIomlgh6wWkJsFn7dghV/fCWSX1VVJ+dRINZy1432fRaJ8GqspvMneBpeLjBe94IwlWKpN+AOR+BNX8QL/uHmfCPlVQXos9AgMBAAECgYAzqbMs434m50UBMmFKKNF6kxNRGnpodBFktLO7FTybu/HF6TFp21a1PMe5IYhfk5AAsBZ6OCUOygWFhhdYZN+5W+dweF3kp1rLE4y5CjwqNlk/g22TAndf9znh/ltHFLvITToqu/eh/34tE1gyNxRbsi1olw/1wv8ZRjM3vtM9QQJBANvNwFq+CJHUyFzkXQB7+ycQFnY8wDq8Uw2Hv9ZMjgIntH7FSlJtdu5mAYPPo6f74slO5tFUMNP7EVppqsjYaNkCQQCraD6iKHo+OIlvvYIKiMXatJGD7N1GNhq5CrhUNPWLHwv/Ih2D3JJdF8IUZOPIJfUxTfM2fZYI+EVdsv6s4RcFAkAGjNYbnighOGcUJZYD6q3sVxVkRqEv3ubWs2HrH/Lna4l8caKqXCq8JfwLkod8/QugFiLYwBqIZqX4vMdjHtfZAkBsAl9dbWZCaPvpxp/4JWGPxDLhz9NLV/KU4bVvkoObq++yUHwKyGYOdVcd5MlIKOsNq5Hzp0Vw14lWVuF2bMxFAkBuNrZksvUULNIaWDKd4rQ6GVzUxXuIZW0ZE6atHYDiXPB4jVAjKRtLxZAV1qH9cr1zNJlcg+RbGYUdF9t4A9n5
-----END PRIVATE KEY-----`

// RSA 签名
function sign(text) {
  const sign = crypto.createSign('RSA-MD5')
  sign.update(text)
  return sign.sign(PRIVATE_KEY, 'base64')
}

// 小程序调用的接口
app.post('/api/pay', (req, res) => {
  try {
    const { amount, goods_des } = req.body
    const order_amt = amount + ''
    const mchnt_order_no = 'TEST' + Date.now()
    const random_str = Date.now() + ''

    const source =
      `mchnt_cd=${MCHNT_CD}|order_type=WECHAT|order_amt=${order_amt}` +
      `|goods_des=${goods_des}|mchnt_order_no=${mchnt_order_no}|random_str=${random_str}`

    const signStr = sign(source)

    res.json({
      mchnt_cd: MCHNT_CD,
      order_type: 'WECHAT',
      order_amt,
      goods_des,
      mchnt_order_no,
      random_str,
      notify_url: 'https://www.baidu.com',
      sign: signStr
    })
  } catch (err) {
    res.status(500).json({ msg: err.message })
  }
})

// 启动
const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log('服务启动成功')
})