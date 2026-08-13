const web3 = require('@solana/web3.js');
const bs58 = require('bs58');

module.exports = async function (req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Sadece POST desteklenir' });
    }

    try {
        const { swapTransaction, privateKey } = req.body;
        
        if (!swapTransaction || !privateKey) {
             return res.status(400).json({ error: 'Eksik veri gönderildi' });
        }

        const secretKey = bs58.decode(privateKey);
        const keypair = web3.Keypair.fromSecretKey(secretKey);

        const transactionBuf = Buffer.from(swapTransaction, 'base64');
        const transaction = web3.VersionedTransaction.deserialize(transactionBuf);
        
        transaction.sign([keypair]);
        
        const signedTx = Buffer.from(transaction.serialize()).toString('base64');
        
        return res.status(200).json({ signedTransaction: signedTx });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};
