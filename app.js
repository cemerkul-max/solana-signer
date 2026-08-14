const express = require('express');
const { Keypair, VersionedTransaction } = require('@solana/web3.js');
const bs58 = require('bs58');

const app = express();
app.use(express.json());

app.post('/sign', (req, res) => {
    try {
        const { swapTransaction, privateKey } = req.body;
        
        if (!swapTransaction || !privateKey) {
            return res.status(400).json({ error: 'Eksik parametre' });
        }

        const secretKey = bs58.decode(privateKey.trim());
        const keypair = Keypair.fromSecretKey(secretKey);

        const transactionBuf = Buffer.from(swapTransaction, 'base64');
        const transaction = VersionedTransaction.deserialize(transactionBuf);
        
        transaction.sign([keypair]);
        
        const signedTx = Buffer.from(transaction.serialize()).toString('base64');
        
        res.status(200).json({ signedTransaction: signedTx });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log('İmza servisi aktif'));
