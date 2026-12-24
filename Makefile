# Butano project Makefile
TARGET := pokemonalmaeterna
ROM_TITLE := ALMAETERNA
ROM_CODE := PAE
USERFLAGS := -D BN_CFG_ASSERT_ENABLED

LIBBUTANO ?= ../butano/butano
include $(LIBBUTANO)/butano.mak
