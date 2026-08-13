const web3 = require('@solana/web3.js');
const bs58 = require('bs58');

export default async function handler(req, res) {
    // Sadece dışarıdan gelen POST isteklerini kabul et
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Sadece POST desteklenir' });
    }

    try {
        const { swapTransaction, privateKey } = req.body;

        if (!swapTransaction || !privateKey) {
             return res.status(400).json({ error: 'Eksik veri gönderildi' });
        }

        // Cüzdanı hazırla
        const secretKey = bs58.decode(privateKey);
        const keypair = web3.Keypair.fromSecretKey(secretKey);

        // İşlemi aç ve imzala
        const transactionBuf = Buffer.from(swapTransaction, 'base64');
        const transaction = web3.VersionedTransaction.deserialize(transactionBuf);

        transaction.sign([keypair]);

        // İmzalı işlemi geri paketle
        const signedTx = Buffer.from(transaction.serialize()).toString('base64');

        return res.status(200).json({ signedTransaction: signedTx });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}
