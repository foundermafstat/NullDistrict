#![no_std]

use soroban_sdk::{contract, contractimpl, contracttype, Address, Bytes, BytesN, Env, Vec};

#[contract]
pub struct QuestRegistry;

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct QuestConfig {
    pub admin: Address,
    pub witness_root: BytesN<32>,
    pub reward_commitments: Vec<BytesN<32>>,
    pub verifier: Address,
    pub badge_contract: Address,
    pub active: bool,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct QuestPublicInputs {
    pub reward_commitment: BytesN<32>,
    pub nullifier: BytesN<32>,
    pub ending_id: u32,
    pub score_tier: u32,
    pub exposure_tier: u32,
    pub witness_status: u32,
    pub proof_hash: BytesN<32>,
    pub transcript_hash: BytesN<32>,
}

#[contracttype]
#[derive(Clone)]
enum DataKey {
    Config(u32),
    Run(Address, u32),
    Nullifier(BytesN<32>),
    Claim(Address, u32),
}

#[contractimpl]
impl QuestRegistry {
    pub fn init_quest(
        env: Env,
        admin: Address,
        quest_id: u32,
        witness_root: BytesN<32>,
        reward_commitments: Vec<BytesN<32>>,
        verifier: Address,
        badge_contract: Address,
    ) {
        admin.require_auth();
        let config = QuestConfig {
            admin,
            witness_root,
            reward_commitments,
            verifier,
            badge_contract,
            active: true,
        };
        env.storage().persistent().set(&DataKey::Config(quest_id), &config);
    }

    pub fn start_run(env: Env, player: Address, quest_id: u32, run_commitment: BytesN<32>) {
        player.require_auth();
        let config: QuestConfig = env
            .storage()
            .persistent()
            .get(&DataKey::Config(quest_id))
            .expect("quest not initialized");
        if !config.active {
            panic!("quest inactive");
        }
        env.storage()
            .persistent()
            .set(&DataKey::Run(player, quest_id), &run_commitment);
    }

    pub fn verify_and_claim(
        env: Env,
        player: Address,
        quest_id: u32,
        proof: Bytes,
        public_inputs: QuestPublicInputs,
    ) -> bool {
        player.require_auth();
        if proof.is_empty() {
            panic!("empty proof");
        }
        let config: QuestConfig = env
            .storage()
            .persistent()
            .get(&DataKey::Config(quest_id))
            .expect("quest not initialized");
        if !config.reward_commitments.contains(&public_inputs.reward_commitment) {
            panic!("unknown reward commitment");
        }
        if Self::is_nullifier_used(env.clone(), public_inputs.nullifier.clone()) {
            panic!("nullifier used");
        }

        env.storage()
            .persistent()
            .set(&DataKey::Nullifier(public_inputs.nullifier), &true);
        env.storage()
            .persistent()
            .set(&DataKey::Claim(player, quest_id), &true);
        true
    }

    pub fn is_nullifier_used(env: Env, nullifier: BytesN<32>) -> bool {
        env.storage()
            .persistent()
            .get(&DataKey::Nullifier(nullifier))
            .unwrap_or(false)
    }
}

#[cfg(test)]
extern crate std;

#[cfg(test)]
mod test {
    use super::*;
    use soroban_sdk::{testutils::Address as _, Bytes, Env};

    fn bytes32(env: &Env, value: u8) -> BytesN<32> {
        BytesN::from_array(env, &[value; 32])
    }

    #[test]
    fn starts_run_and_claims_once() {
        let env = Env::default();
        env.mock_all_auths();
        let contract_id = env.register(QuestRegistry, ());
        let client = QuestRegistryClient::new(&env, &contract_id);
        let admin = Address::generate(&env);
        let player = Address::generate(&env);
        let verifier = Address::generate(&env);
        let badge = Address::generate(&env);
        let reward = bytes32(&env, 3);
        let mut rewards = Vec::new(&env);
        rewards.push_back(reward.clone());

        client.init_quest(&admin, &1, &bytes32(&env, 1), &rewards, &verifier, &badge);
        client.start_run(&player, &1, &bytes32(&env, 2));

        let inputs = QuestPublicInputs {
            reward_commitment: reward,
            nullifier: bytes32(&env, 4),
            ending_id: 1,
            score_tier: 2,
            exposure_tier: 1,
            witness_status: 1,
            proof_hash: bytes32(&env, 5),
            transcript_hash: bytes32(&env, 6),
        };
        let proof = Bytes::from_slice(&env, &[1, 2, 3]);

        assert!(client.verify_and_claim(&player, &1, &proof, &inputs));
        assert!(client.is_nullifier_used(&inputs.nullifier));
    }

    #[test]
    #[should_panic(expected = "nullifier used")]
    fn rejects_reused_nullifier() {
        let env = Env::default();
        env.mock_all_auths();
        let contract_id = env.register(QuestRegistry, ());
        let client = QuestRegistryClient::new(&env, &contract_id);
        let admin = Address::generate(&env);
        let player = Address::generate(&env);
        let verifier = Address::generate(&env);
        let badge = Address::generate(&env);
        let reward = bytes32(&env, 3);
        let mut rewards = Vec::new(&env);
        rewards.push_back(reward.clone());
        let proof = Bytes::from_slice(&env, &[1]);
        let inputs = QuestPublicInputs {
            reward_commitment: reward,
            nullifier: bytes32(&env, 4),
            ending_id: 1,
            score_tier: 2,
            exposure_tier: 1,
            witness_status: 1,
            proof_hash: bytes32(&env, 5),
            transcript_hash: bytes32(&env, 6),
        };

        client.init_quest(&admin, &1, &bytes32(&env, 1), &rewards, &verifier, &badge);
        client.start_run(&player, &1, &bytes32(&env, 2));
        client.verify_and_claim(&player, &1, &proof, &inputs);
        client.verify_and_claim(&player, &1, &proof, &inputs);
    }
}
