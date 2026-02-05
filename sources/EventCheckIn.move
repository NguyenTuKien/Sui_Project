module event_checkin_nft::event_checkin;

use sui::object::{UID, ID};
use sui::tx_context::TxContext;
use sui::transfer;
use sui::event;
use std::string::{Self, String};
use sui::clock::{Self, Clock};
use sui::bcs;

/// Event object containing event information
public struct Event has key {
    id: UID,
    event_id: String,
    name: String,
    description: String,
    organizer: address,
    start_time: u64,
    end_time: u64,
    max_participants: u64,
    current_participants: u64,
    check_ins: vector<address>,
    check_in_times: vector<u64>,
    created_at: u64,
}

/// Attendance NFT - Certificate of participation
public struct AttendanceNFT has key, store {
    id: UID,
    event_id: String,
    event_name: String,
    participant: address,
    check_in_time: u64,
    image_url: String,
}

/// Leaderboard data stored in Event
public struct LeaderboardData has store {
    participant: address,
    check_in_time: u64,
    position: u64,
}

/// Events emitted
public struct EventCreated has copy, drop {
    event_id: String,
    organizer: address,
    name: String,
    event_object_id: ID,
}

public struct CheckInCompleted has copy, drop {
    event_id: String,
    participant: address,
    check_in_time: u64,
    nft_id: ID,
    position: u64,
}

/// Error codes
const EEventNotFound: u64 = 0;
const EEventEnded: u64 = 1;
const EEventNotStarted: u64 = 2;
const EAlreadyCheckedIn: u64 = 3;
const EEventFull: u64 = 4;
const EInvalidTime: u64 = 5;
const EUnauthorized: u64 = 6;

/// Create a new event
public entry fun create_event(
    name: String,
    description: String,
    start_time: u64,
    end_time: u64,
    max_participants: u64,
    ctx: &mut TxContext
) {
    assert!(start_time < end_time, EInvalidTime);
    assert!(max_participants > 0, EInvalidTime);

    // Create event object first
    let event = Event {
        id: object::new(ctx),
        event_id: string::utf8(b"EVENT_"), // Will be updated after getting object ID
        name,
        description,
        organizer: tx_context::sender(ctx),
        start_time,
        end_time,
        max_participants,
        current_participants: 0,
        check_ins: vector::empty<address>(),
        check_in_times: vector::empty<u64>(),
        created_at: tx_context::epoch_timestamp_ms(ctx),
    };

    let event_object_id = object::id(&event);

    // Copy strings for event emission
    let mut event_id_copy = string::utf8(b"");
    string::append(&mut event_id_copy, event.event_id);
    let mut name_copy = string::utf8(b"");
    string::append(&mut name_copy, event.name);

    transfer::share_object(event);

    event::emit(EventCreated {
        event_id: event_id_copy,
        organizer: tx_context::sender(ctx),
        name: name_copy,
        event_object_id,
    });
}

/// Check-in to an event and mint Attendance NFT
public entry fun check_in(
    event: &mut Event,
    clock: &Clock,
    ctx: &mut TxContext
) {
    let current_time = clock::timestamp_ms(clock);
    let sender = tx_context::sender(ctx);

    // Check if event has started
    assert!(current_time >= event.start_time, EEventNotStarted);
    
    // Check if event has ended
    assert!(current_time <= event.end_time, EEventEnded);

    // Check if already checked in
    let (found, _) = vector::index_of(&event.check_ins, &sender);
    assert!(!found, EAlreadyCheckedIn);

    // Check if event is full
    assert!(event.current_participants < event.max_participants, EEventFull);

    // Add participant
    vector::push_back(&mut event.check_ins, sender);
    vector::push_back(&mut event.check_in_times, current_time);
    event.current_participants = event.current_participants + 1;
    
    let position = event.current_participants;

    // Mint Attendance NFT
    let nft = AttendanceNFT {
        id: object::new(ctx),
        event_id: event.event_id,
        event_name: event.name,
        participant: sender,
        check_in_time: current_time,
        image_url: string::utf8(b"https://api.dicebear.com/7.x/shapes/svg?seed="),
    };

    let nft_id = object::id(&nft);
    transfer::transfer(nft, sender);

    // Emit event
    let mut event_id_copy = string::utf8(b"");
    string::append(&mut event_id_copy, event.event_id);

    event::emit(CheckInCompleted {
        event_id: event_id_copy,
        participant: sender,
        check_in_time: current_time,
        nft_id,
        position,
    });
}

/// Get event information
public fun get_event_info(event: &Event): (String, String, String, address, u64, u64, u64, u64) {
    (
        event.event_id,
        event.name,
        event.description,
        event.organizer,
        event.start_time,
        event.end_time,
        event.current_participants,
        event.max_participants,
    )
}

/// Get check-in list with addresses
public fun get_check_ins(event: &Event): vector<address> {
    event.check_ins
}

/// Get check-in times
public fun get_check_in_times(event: &Event): vector<u64> {
    event.check_in_times
}

/// Get leaderboard data (top N participants by check-in time)
public fun get_leaderboard(event: &Event, limit: u64): vector<LeaderboardData> {
    let len = vector::length(&event.check_ins);
    let mut result = vector::empty<LeaderboardData>();
    let mut i = 0;
    let mut count = 0;
    
    while (i < len && count < limit) {
        let participant = *vector::borrow(&event.check_ins, i);
        let check_in_time = *vector::borrow(&event.check_in_times, i);
        let position = i + 1;
        
        vector::push_back(&mut result, LeaderboardData {
            participant,
            check_in_time,
            position,
        });
        i = i + 1;
        count = count + 1;
    };
    
    result
}

/// Check if user has checked in
public fun has_checked_in(event: &Event, participant: address): bool {
    let (found, _) = vector::index_of(&event.check_ins, &participant);
    found
}

/// Get participant position in leaderboard
public fun get_participant_position(event: &Event, participant: address): u64 {
    let (found, index) = vector::index_of(&event.check_ins, &participant);
    if (found) {
        index + 1
    } else {
        0
    }
}

/// Get current participants count
public fun get_participant_count(event: &Event): u64 {
    event.current_participants
}

/// Get NFT information
public fun get_nft_info(nft: &AttendanceNFT): (String, String, address, u64) {
    (
        nft.event_id,
        nft.event_name,
        nft.participant,
        nft.check_in_time,
    )
}
