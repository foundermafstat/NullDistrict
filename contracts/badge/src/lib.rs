#![no_std]

use soroban_sdk::{contract, contractimpl, contracttype, Address, BytesN, Env};

#[contract]
pub struct BadgeContract;

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct BadgeMetadata {
    pub quest_id: u32,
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
    Admin,
    Badge(Address, u32),
}

#[contractimpl]
impl BadgeContract {
    pub fn init(env: Env, admin: Address) {
        admin.require_auth();
        env.storage().persistent().set(&DataKey::Admin, &admin);
    }

    pub fn mint_badge(env: Env, to: Address, metadata: BadgeMetadata) {
        let admin: Address = env
            .storage()
            .persistent()
            .get(&DataKey::Admin)
            .expect("not initialized");
        admin.require_auth();
        env.storage()
            .persistent()
            .set(&DataKey::Badge(to, metadata.quest_id), &metadata);
    }

    pub fn get_badge(env: Env, player: Address, quest_id: u32) -> Option<BadgeMetadata> {
        env.storage().persistent().get(&DataKey::Badge(player, quest_id))
    }

    pub fn transfer(_env: Env, _from: Address, _to: Address, _quest_id: u32) {
        panic!("NON_TRANSFERABLE");
    }
}

#[cfg(test)]
extern crate std;

#[cfg(test)]
mod test {
    use super::*;
    use soroban_sdk::{testutils::Address as _, Env};

    fn bytes32(env: &Env, value: u8) -> BytesN<32> {
        BytesN::from_array(env, &[value; 32])
    }

    #[test]
    fn mints_and_reads_badge() {
        let env = Env::default();
        env.mock_all_auths();
        let contract_id = env.register(BadgeContract, ());
        let client = BadgeContractClient::new(&env, &contract_id);
        let admin = Address::generate(&env);
        let player = Address::generate(&env);
        let metadata = BadgeMetadata {
            quest_id: 1,
            ending_id: 1,
            score_tier: 2,
            exposure_tier: 1,
            witness_status: 1,
            proof_hash: bytes32(&env, 8),
            transcript_hash: bytes32(&env, 9),
        };

        client.init(&admin);
        client.mint_badge(&player, &metadata);

        assert_eq!(client.get_badge(&player, &1), Some(metadata));
    }

    #[test]
    #[should_panic(expected = "NON_TRANSFERABLE")]
    fn rejects_transfer() {
        let env = Env::default();
        let contract_id = env.register(BadgeContract, ());
        let client = BadgeContractClient::new(&env, &contract_id);
        client.transfer(&Address::generate(&env), &Address::generate(&env), &1);
    }
}
