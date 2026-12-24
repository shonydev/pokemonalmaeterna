#include "bn_core.h"
#include "bn_keypad.h"
#include "bn_display.h"

int main()
{
    bn::core::init();

    // Base nativa de Pokémon Alma Eterna.
    // La escena de mapa y los sprites se incorporan en el siguiente hito.
    while(true)
    {
        bn::core::update();
    }
}
