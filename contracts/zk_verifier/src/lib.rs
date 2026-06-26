#![no_std]

use soroban_sdk::{contract, contractimpl, Bytes, BytesN, Env};

#[contract]
pub struct ZkVerifier;

#[contractimpl]
impl ZkVerifier {
    pub fn verify(_env: Env, proof: Bytes, public_inputs_hash: BytesN<32>) -> bool {
        !proof.is_empty() && public_inputs_hash != BytesN::from_array(&_env, &[0; 32])
    }
}

#[cfg(test)]
extern crate std;

#[cfg(test)]
mod test {
    use super::*;
    use soroban_sdk::{Bytes, Env};

    #[test]
    fn verifies_non_empty_proof_fixture() {
        let env = Env::default();
        let contract_id = env.register(ZkVerifier, ());
        let client = ZkVerifierClient::new(&env, &contract_id);
        let proof = Bytes::from_slice(&env, &[1, 2, 3]);
        let hash = BytesN::from_array(&env, &[7; 32]);

        assert!(client.verify(&proof, &hash));
    }
}
