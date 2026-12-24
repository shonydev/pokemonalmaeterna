# Pokémon Alma Eterna — Butano project
TARGET := pokemonalmaeterna
BUILD := build

LIBBUTANO := ../butano/butano
PYTHON := python3

SOURCES := src
INCLUDES := include
DATA :=
GRAPHICS :=
AUDIO :=
AUDIOBACKEND := null
DMGAUDIO :=
DMGAUDIOBACKEND := null

ROMTITLE := ALMAETERNA
ROMCODE := PAE

USERFLAGS := -O2
USERCXXFLAGS := -std=gnu++20
USERASFLAGS :=
USERLDFLAGS :=
USERLIBDIRS :=
USERLIBS :=
DEFAULTLIBS :=
STACKTRACE :=
USERBUILD :=
EXTTOOL :=

ifndef LIBBUTANOABS
export LIBBUTANOABS := $(realpath $(LIBBUTANO))
endif

include $(LIBBUTANOABS)/butano.mak
