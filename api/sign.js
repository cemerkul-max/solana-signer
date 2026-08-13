const { Keypair, VersionedTransaction } = require('@solana/web3.js');
const bs58 = require('bs58');

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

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
    
    return res.status(200).json({ signedTransaction: signedTx });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
