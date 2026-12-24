#include "bn_core.h"
#include "bn_keypad.h"
#include "bn_regular_bg_ptr.h"
#include "bn_regular_bg_items_town.h"
#include "bn_sprite_ptr.h"
#include "bn_sprite_items_trainer.h"

namespace
{
    void update_player(bn::sprite_ptr& player)
    {
        constexpr bn::fixed speed = 1.25;
        bn::fixed x = player.x();
        bn::fixed y = player.y();
        if(bn::keypad::left_held()) x -= speed;
        if(bn::keypad::right_held()) x += speed;
        if(bn::keypad::up_held()) y -= speed;
        if(bn::keypad::down_held()) y += speed;
        if(x < -108) x = -108;
        if(x > 108) x = 108;
        if(y < -60) y = -60;
        if(y > 60) y = 60;
        player.set_position(x, y);
    }
}

int main()
{
    bn::core::init();
    bn::regular_bg_ptr town = bn::regular_bg_items::town.create_bg(0, 0);
    town.set_priority(1);
    bn::sprite_ptr player = bn::sprite_items::trainer.create_sprite(0, 20);
    player.set_bg_priority(0);
    while(true)
    {
        update_player(player);
        bn::core::update();
    }
}
