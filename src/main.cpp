#include "bn_core.h"
#include "bn_keypad.h"

// Primera escena de Pokémon Alma Eterna.
// Renderizado bitmap Mode 3 (240x160) para validar la ROM en hardware/emulador.
// Butano se ocupa del ciclo principal y de la lectura de controles.

namespace
{
    constexpr int SCREEN_W = 240;
    constexpr int SCREEN_H = 160;
    constexpr unsigned short* VRAM = reinterpret_cast<unsigned short*>(0x06000000);
    constexpr unsigned int REG_DISPCNT = 0x04000000;

    constexpr unsigned short rgb(int r, int g, int b)
    {
        return static_cast<unsigned short>((r & 31) | ((g & 31) << 5) | ((b & 31) << 10));
    }

    constexpr unsigned short grass = rgb(12, 23, 9);
    constexpr unsigned short grass_light = rgb(16, 27, 11);
    constexpr unsigned short grass_dark = rgb(8, 18, 7);
    constexpr unsigned short path = rgb(24, 20, 12);
    constexpr unsigned short path_light = rgb(28, 24, 15);
    constexpr unsigned short tree = rgb(5, 15, 7);
    constexpr unsigned short tree_light = rgb(9, 22, 10);
    constexpr unsigned short trunk = rgb(19, 11, 6);
    constexpr unsigned short roof = rgb(24, 8, 8);
    constexpr unsigned short roof_light = rgb(31, 13, 10);
    constexpr unsigned short wall = rgb(26, 23, 17);
    constexpr unsigned short wall_shadow = rgb(19, 17, 13);
    constexpr unsigned short window_color = rgb(8, 19, 27);
    constexpr unsigned short skin = rgb(29, 20, 14);
    constexpr unsigned short shirt = rgb(8, 14, 27);
    constexpr unsigned short pants = rgb(7, 9, 17);
    constexpr unsigned short red = rgb(29, 6, 7);
    constexpr unsigned short cream = rgb(30, 27, 20);
    constexpr unsigned short black = rgb(2, 3, 5);

    int player_x = 112;
    int player_y = 91;
    int follower_x = 98;
    int follower_y = 91;
    int frame = 0;

    void fill_rect(int x, int y, int w, int h, unsigned short color)
    {
        if(x < 0) { w += x; x = 0; }
        if(y < 0) { h += y; y = 0; }
        if(x + w > SCREEN_W) { w = SCREEN_W - x; }
        if(y + h > SCREEN_H) { h = SCREEN_H - y; }
        if(w <= 0 || h <= 0) { return; }

        for(int py = y; py < y + h; ++py)
        {
            unsigned short* line = VRAM + py * SCREEN_W + x;
            for(int px = 0; px < w; ++px)
            {
                line[px] = color;
            }
        }
    }

    void pixel(int x, int y, unsigned short color)
    {
        if(x >= 0 && x < SCREEN_W && y >= 0 && y < SCREEN_H)
        {
            VRAM[y * SCREEN_W + x] = color;
        }
    }

    void draw_tree(int x, int y)
    {
        fill_rect(x + 8, y + 19, 7, 13, trunk);
        fill_rect(x + 2, y + 8, 19, 17, tree);
        fill_rect(x + 5, y + 3, 14, 18, tree_light);
        fill_rect(x + 8, y, 9, 12, tree);
        fill_rect(x + 7, y + 7, 3, 3, grass_light);
        fill_rect(x + 14, y + 13, 3, 3, grass_dark);
    }

    void draw_house()
    {
        // Casa de campo en la parte superior derecha.
        fill_rect(157, 24, 59, 43, wall_shadow);
        fill_rect(160, 24, 53, 39, wall);
        fill_rect(153, 20, 67, 13, roof);
        fill_rect(160, 13, 53, 13, roof_light);
        fill_rect(168, 7, 37, 10, roof);
        fill_rect(178, 43, 13, 20, trunk);
        fill_rect(181, 46, 7, 17, rgb(12, 7, 5));
        fill_rect(198, 37, 10, 10, window_color);
        fill_rect(202, 37, 2, 10, cream);
        fill_rect(198, 41, 10, 2, cream);
        fill_rect(155, 63, 65, 3, grass_dark);
    }

    void draw_player(int x, int y)
    {
        // Entrenador original: gorra roja, chaqueta azul y pantalón oscuro.
        fill_rect(x + 4, y, 9, 3, red);
        fill_rect(x + 2, y + 3, 13, 3, red);
        fill_rect(x + 4, y + 6, 9, 7, skin);
        fill_rect(x + 3, y + 6, 2, 5, black);
        fill_rect(x + 12, y + 6, 2, 5, black);
        fill_rect(x + 3, y + 13, 11, 7, shirt);
        fill_rect(x + 1, y + 14, 3, 6, shirt);
        fill_rect(x + 13, y + 14, 3, 6, shirt);
        fill_rect(x + 4, y + 20, 4, 5, pants);
        fill_rect(x + 10, y + 20, 4, 5, pants);
        fill_rect(x + 3, y + 24, 5, 2, black);
        fill_rect(x + 10, y + 24, 5, 2, black);
        pixel(x + 6, y + 8, black);
        pixel(x + 11, y + 8, black);
    }

    void draw_companion(int x, int y)
    {
        // Pequeño compañero original inspirado en una criatura eléctrica.
        fill_rect(x + 4, y + 7, 12, 10, rgb(29, 25, 4));
        fill_rect(x + 2, y + 9, 4, 6, rgb(29, 25, 4));
        fill_rect(x + 14, y + 9, 4, 6, rgb(29, 25, 4));
        fill_rect(x + 5, y + 3, 4, 6, rgb(29, 25, 4));
        fill_rect(x + 12, y + 3, 4, 6, rgb(29, 25, 4));
        fill_rect(x + 5, y + 15, 4, 4, rgb(29, 25, 4));
        fill_rect(x + 12, y + 15, 4, 4, rgb(29, 25, 4));
        fill_rect(x + 6, y + 9, 2, 2, black);
        fill_rect(x + 13, y + 9, 2, 2, black);
        pixel(x + 3, y + 5, rgb(29, 5, 5));
        pixel(x + 16, y + 5, rgb(29, 5, 5));
        fill_rect(x + 17, y + 1, 3, 3, rgb(29, 25, 4));
    }

    void draw_scene()
    {
        fill_rect(0, 0, SCREEN_W, SCREEN_H, grass);

        // Textura sencilla de hierba.
        for(int y = 4; y < SCREEN_H; y += 13)
        {
            for(int x = (y % 2) ? 5 : 11; x < SCREEN_W; x += 23)
            {
                pixel(x, y, grass_light);
                pixel(x + 1, y + 1, grass_dark);
            }
        }

        // Camino que conecta la casa con el sur del mapa.
        fill_rect(24, 71, 116, 25, path);
        fill_rect(119, 71, 22, 89, path);
        fill_rect(24, 74, 116, 2, path_light);
        fill_rect(122, 74, 2, 86, path_light);
        fill_rect(28, 91, 110, 2, rgb(20, 17, 11));

        draw_house();
        draw_tree(13, 18);
        draw_tree(42, 19);
        draw_tree(15, 112);
        draw_tree(190, 105);
        draw_tree(211, 82);
        draw_tree(77, 119);
        draw_tree(145, 8);

        // Flores pequeñas.
        pixel(53, 57, cream);
        pixel(54, 57, rgb(29, 10, 15));
        pixel(88, 106, cream);
        pixel(89, 106, rgb(29, 10, 15));
        pixel(226, 47, cream);
        pixel(227, 47, rgb(29, 10, 15));

        // Marco de interfaz discreto, estilo portátil.
        fill_rect(0, 0, SCREEN_W, 5, rgb(4, 8, 9));
        fill_rect(0, 155, SCREEN_W, 5, rgb(4, 8, 9));
        fill_rect(5, 1, 68, 2, rgb(14, 22, 16));
        fill_rect(167, 1, 68, 2, rgb(14, 22, 16));

        draw_companion(follower_x, follower_y);
        draw_player(player_x, player_y);
    }

    void update_player()
    {
        int next_x = player_x;
        int next_y = player_y;

        if(bn::keypad::left_held()) { --next_x; }
        if(bn::keypad::right_held()) { ++next_x; }
        if(bn::keypad::up_held()) { --next_y; }
        if(bn::keypad::down_held()) { ++next_y; }

        if(next_x < 2) { next_x = 2; }
        if(next_x > 222) { next_x = 222; }
        if(next_y < 7) { next_y = 7; }
        if(next_y > 128) { next_y = 128; }

        if(next_x != player_x || next_y != player_y)
        {
            follower_x = player_x - 18;
            follower_y = player_y + 2;
            player_x = next_x;
            player_y = next_y;
        }
    }
}

int main()
{
    bn::core::init();

    // Mode 3: framebuffer de 240x160 a 15 bits, disponible en toda GBA.
    *reinterpret_cast<volatile unsigned int*>(REG_DISPCNT) = 0x00000403;

    while(true)
    {
        update_player();
        draw_scene();
        ++frame;
        bn::core::update();
    }
}
